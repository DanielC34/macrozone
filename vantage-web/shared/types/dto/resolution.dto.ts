import { ExtractedFoodDto } from './llm.dto';

/**
 * DTO for a normalized food concept.
 */
export interface ResolvedFoodDto {
  canonicalName: string; // e.g., "Egg, whole, fried"
  searchQueries: string[]; // Expanded queries used for USDA search
}

/**
 * DTO for a potential USDA match candidate.
 * Includes enough nutrient data for immediate calculation.
 */
export interface FoodCandidateDto {
  fdcId: number;
  description: string;
  relevanceScore: number; // 0-1
  matchType: 'exact' | 'partial' | 'fuzzy';
  category?: string;
  
  // Embedded nutrient data from search result (fallback/fast-path)
  nutrients: {
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
  };
  servingSize: number;
  servingSizeUnit: string;
  isPer100g: boolean;
}

/**
 * DTO representing the result of the matching engine process for one food item.
 */
export interface FoodResolutionResultDto {
  source: ExtractedFoodDto;
  resolved: ResolvedFoodDto;
  candidates: FoodCandidateDto[];
  bestMatch: FoodCandidateDto | null;
  confidence: 'high' | 'medium' | 'low';
}
