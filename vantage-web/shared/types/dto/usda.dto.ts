/**
 * DTO representing standardized nutrient values.
 */
export interface USDANutrientDto {
  calories: number;
  protein: number; // in grams
  carbs: number;   // in grams
  fats: number;    // in grams
}

/**
 * DTO for the authoritative response from the USDA Nutrition Service.
 */
export interface USDAFoodResponseDto {
  fdcId: number;
  description: string;
  nutrients: USDANutrientDto;
  servingSize: number;
  servingSizeUnit: string;
  baseUnit: string; // e.g., "100g" or "1 piece"
  isPer100g: boolean;
}
