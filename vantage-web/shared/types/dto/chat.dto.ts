import { MealMacroSummaryDto } from './calculation.dto';
import { FoodResolutionResultDto } from './resolution.dto';

/**
 * DTO for the incoming conversational meal log request.
 */
export interface LogMealRequestDto {
  text: string;      // "2 eggs and toast"
  userId: string;
  timestamp: string; // ISO-8601
}

/**
 * DTO for the final API response after the full pipeline.
 */
export interface LogMealResponseDto {
  success: boolean;
  summary: MealMacroSummaryDto;
  resolutions: FoodResolutionResultDto[]; // Trace for UI feedback
  error?: {
    message: string;
    code: string;
  };
}
