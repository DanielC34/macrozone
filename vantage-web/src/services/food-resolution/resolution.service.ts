import { IFoodResolutionService, IUSDAService } from '../../types/interfaces/services.interface';
import { ExtractedFoodDto } from '../../types/dto/llm.dto';
import { FoodResolutionResultDto, FoodCandidateDto, ResolvedFoodDto } from '../../types/dto/resolution.dto';
import { USDAFoodResponseDto } from '../../types/dto/usda.dto';

/**
 * Layer 2: Food Resolution Service (Matching Engine)
 * Responsibility: Map natural language food descriptions to USDA concepts using scoring.
 * 
 * Follows the 5-step pipeline: Normalize -> Expand -> Retrieve -> Score -> Select.
 */
export class FoodResolutionService implements IFoodResolutionService {
  private readonly CONFIDENCE_THRESHOLDS = {
    HIGH: 0.85,
    MEDIUM: 0.60
  };

  constructor(private usdaService: IUSDAService) {}

  /**
   * Orchestrates the 5-step matching engine pipeline.
   */
  async resolve(item: ExtractedFoodDto): Promise<FoodResolutionResultDto> {
    // Step 1: Normalize Input
    const normalizedName = this.normalize(item.food);

    // Step 2: Generate Search Queries
    const searchQueries = this.generateSearchQueries(normalizedName, item.modifiers);

    // Step 3: Candidate Retrieval
    const allCandidates: FoodCandidateDto[] = [];
    for (const query of searchQueries) {
      const usdaResults = await this.usdaService.search(query);
      
      // Convert raw USDA results to candidates
      const candidates = usdaResults.map((result: USDAFoodResponseDto) => 
        this.createCandidate(result, normalizedName, item.modifiers)
      );
      
      allCandidates.push(...candidates);
    }

    // Step 4: Scoring & Step 5: Selection
    // Remove duplicates (by fdcId) and sort by relevance
    const uniqueCandidates = this.deduplicateCandidates(allCandidates);
    const sortedCandidates = uniqueCandidates.sort((a, b) => b.relevanceScore - a.relevanceScore);
    
    const bestMatch = sortedCandidates.length > 0 ? sortedCandidates[0] : null;

    // Step 6: Confidence Model
    const confidence = this.calculateConfidence(bestMatch?.relevanceScore || 0);

    return {
      source: item,
      resolved: {
        canonicalName: normalizedName,
        searchQueries: searchQueries
      },
      candidates: sortedCandidates.slice(0, 5), // Return top 5 for trace
      bestMatch: bestMatch,
      confidence: confidence
    };
  }

  /**
   * Step 1: Normalize food description.
   * Standardizes naming and removes pluralization.
   */
  private normalize(food: string): string {
    return food
      .toLowerCase()
      .trim()
      .replace(/s$/, '') // Simple plural removal
      .replace(/ies$/, 'y'); // e.g. fries -> fry
  }

  /**
   * Step 2: Query Expansion.
   * Generates multiple search variations.
   */
  private generateSearchQueries(name: string, modifiers?: string[]): string[] {
    const queries = [name];
    
    if (modifiers && modifiers.length > 0) {
      // Add modifier combinations
      queries.push(`${modifiers.join(' ')} ${name}`);
      queries.push(`${name} ${modifiers[0]}`);
    }
    
    return [...new Set(queries)].slice(0, 3); // Max 3 queries
  }

  /**
   * Step 4: Scoring Logic.
   * Evaluates semantic similarity, preparation, and category.
   */
  private createCandidate(
    result: USDAFoodResponseDto, 
    normalizedInput: string, 
    modifiers?: string[]
  ): FoodCandidateDto {
    let score = 0;
    const description = result.description.toLowerCase();

    // 1. Semantic Similarity (Basic string matching)
    if (description === normalizedInput) score += 0.6;
    else if (description.includes(normalizedInput)) score += 0.4;

    // 2. Preparation/Modifier Match
    if (modifiers) {
      let modMatchCount = 0;
      for (const mod of modifiers) {
        if (description.includes(mod.toLowerCase())) {
          modMatchCount++;
        }
      }
      score += (modMatchCount / modifiers.length) * 0.3;
    }

    // 3. Category/Context (Simple heuristic for SR Legacy vs Survey)
    // For MVP, we favor SR Legacy/Foundation data if available (simplified here)
    if (description.includes('raw') && !modifiers?.includes('cooked')) {
       // if user didn't specify prep, raw is often the base
       score += 0.05;
    }

    return {
      fdcId: result.fdcId,
      description: result.description,
      relevanceScore: Math.min(score, 1.0),
      matchType: score > 0.8 ? 'exact' : score > 0.4 ? 'partial' : 'fuzzy',
      category: (result as any).dataType // USDA data type as category
    };
  }

  /**
   * Step 6: Confidence Thresholds.
   */
  private calculateConfidence(score: number): 'high' | 'medium' | 'low' {
    if (score >= this.CONFIDENCE_THRESHOLDS.HIGH) return 'high';
    if (score >= this.CONFIDENCE_THRESHOLDS.MEDIUM) return 'medium';
    return 'low';
  }

  private deduplicateCandidates(candidates: FoodCandidateDto[]): FoodCandidateDto[] {
    const seen = new Set<number>();
    return candidates.filter(c => {
      if (seen.has(c.fdcId)) return false;
      seen.add(c.fdcId);
      return true;
    });
  }
}
