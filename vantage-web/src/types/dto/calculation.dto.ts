import { USDANutrientDto } from './usda.dto';

/**
 * DTO for the result of a single macro calculation.
 * CONSTRAINT: Deterministic math only. No AI.
 */
export interface CalculatedMacroDto {
  fdcId: number;
  foodName: string;
  quantity: number;
  unit: string;
  calculatedNutrients: USDANutrientDto;
}

/**
 * DTO aggregating the entire meal's nutritional values.
 */
export interface MealMacroSummaryDto {
  items: CalculatedMacroDto[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFats: number;
}
