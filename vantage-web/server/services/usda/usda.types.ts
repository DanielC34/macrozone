/**
 * Internal types representing the raw structure of USDA FoodData Central API responses.
 * These types are isolated within the USDA service layer.
 */

export interface RawUSDANutrient {
  nutrientId: number;
  nutrientName: string;
  value: number;
  unitName: string;
}

export interface RawUSDAFoodItem {
  fdcId: number;
  description: string;
  foodNutrients: RawUSDANutrient[];
  servingSize?: number;
  servingSizeUnit?: string;
  dataType?: string;
  brandOwner?: string;
}

export interface RawUSDASearchResponse {
  totalHits: number;
  foods: RawUSDAFoodItem[];
}
