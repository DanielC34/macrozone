import { MealMacroSummaryDto } from './calculation.dto';
import { FoodResolutionResultDto } from './resolution.dto';
import { USDAFoodResponseDto } from './usda.dto';

/**
 * DTO for storing a meal log entry in the database.
 */
export interface MealLogDto {
  id?: string;
  userId: string;
  timestamp: string;
  rawInput: string;
  summary: MealMacroSummaryDto;
  resolutionTrace: FoodResolutionResultDto[];
}

/**
 * DTO for the "Solwezi Rule" mapping cache.
 */
export interface CachedFoodMappingDto {
  normalizedPhrase: string; // e.g., "fried egg"
  fdcId: number;            // e.g., 173424
  lastUsed: string;
  hitCount: number;
}

/**
 * DTO for caching authoritative USDA data.
 */
export interface CachedUSDAFoodDto {
  fdcId: number;
  data: USDAFoodResponseDto;
  cachedAt: string;
}
