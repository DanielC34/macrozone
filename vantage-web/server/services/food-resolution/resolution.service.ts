import { IFoodResolutionService, IUSDAService } from '../../../shared/types/interfaces/services.interface';
import { ExtractedFoodDto } from '../../../shared/types/dto/llm.dto';
import { FoodResolutionResultDto, FoodCandidateDto, ResolvedFoodDto } from '../../../shared/types/dto/resolution.dto';
import { USDAFoodResponseDto } from '../../../shared/types/dto/usda.dto';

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
    console.log(`[Trace][Step 2] Normalized Name: "${normalizedName}"`);

    // Step 2: Generate Search Queries
    const searchQueries = this.generateSearchQueries(normalizedName, item.modifiers);
    console.log(`[Trace][Step 2] Expanded Queries:`, searchQueries);

    // Step 3: Candidate Retrieval
    const allCandidates: FoodCandidateDto[] = [];
    for (const query of searchQueries) {
      console.log(`[Resolution] Searching USDA for: "${query}"...`);
      const searchResult = await this.usdaService.search(query);
      
      if (!searchResult.success) {
        console.error(`[Resolution] USDA Search failed for "${query}":`, searchResult.error);
        continue;
      }

      const usdaResults = searchResult.data;
      
      // Convert raw USDA results to candidates
      const candidates = usdaResults.map((result: USDAFoodResponseDto) => 
        this.createCandidate(result, normalizedName, item.modifiers || [], item)
      );
      
      console.log(`[Resolution] Query "${query}" returned ${candidates.length} candidates.`);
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
      .replace(/\d+/g, '') // Remove digits
      .replace(/\b(of|with|and|a|an|the)\b/g, '') // Remove fillers
      .replace(/\s+/g, ' ') // Collapse spaces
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
    modifiers: string[],
    originalQuery: ExtractedFoodDto
  ): FoodCandidateDto {
    let score = 0;
    const description = result.description.toLowerCase();
    const dataType = (result as any).category || (result as any).dataType || '';

    // 1. Semantic Similarity (Basic string matching)
    if (description === normalizedInput) {
      score += 0.6;
    } else if (description.startsWith(normalizedInput)) {
      score += 0.45;
    } else if (description.includes(normalizedInput)) {
      score += 0.3;
    }

    // 2. Preparation/Modifier Match
    if (modifiers && modifiers.length > 0) {
      let modMatchCount = 0;
      for (const mod of modifiers) {
        if (description.includes(mod.toLowerCase())) {
          modMatchCount++;
        }
      }
      score += (modMatchCount / modifiers.length) * 0.25;
    }

    // 3. Data Source Preference (The Reliability Rule)
    if (dataType === 'Foundation' || dataType === 'SR Legacy') {
      score += 0.2;
    } else if (dataType === 'Branded') {
      score -= 0.3;
    } else if (dataType.includes('Survey')) {
      score -= 0.1;
    }

    // 5. Unit-Weight Bonus (For discrete items like "2 eggs")
    // If user provides a quantity but no unit, we prefer foods with specific serving weights (not 100g)
    if (!originalQuery.unit && result.servingSize && result.servingSize !== 100) {
      score += 0.1;
    }

    // 6. Prefix Bonus (Higher precision for starting matches)
    if (description.startsWith(originalQuery.food.toLowerCase())) {
      score += 0.1;
    }

    return {
      fdcId: result.fdcId,
      description: result.description,
      relevanceScore: Math.max(0, Math.min(score, 1.0)),
      matchType: score > 0.8 ? 'exact' : score > 0.4 ? 'partial' : 'fuzzy',
      category: dataType,
      nutrients: result.nutrients,
      servingSize: result.servingSize,
      servingSizeUnit: result.servingSizeUnit,
      isPer100g: result.isPer100g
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
