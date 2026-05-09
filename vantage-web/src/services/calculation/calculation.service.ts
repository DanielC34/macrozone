import { ICalculationService } from '../../types/interfaces/services.interface';
import { USDAFoodResponseDto, USDANutrientDto } from '../../types/dto/usda.dto';
import { CalculatedMacroDto, MealMacroSummaryDto } from '../../types/dto/calculation.dto';

/**
 * Layer 4: Calculation Service
 * Responsibility: Purely mathematical macronutrient scaling and aggregation.
 * 
 * CONSTRAINT: Must remain 100% deterministic and stateless. No side effects.
 */
export class CalculationService implements ICalculationService {
  /**
   * Calculates macros for a specific food item based on quantity and unit.
   * Maps USDA reference values to user-defined quantities.
   */
  calculateItem(foodData: USDAFoodResponseDto, quantity: number, unit: string): CalculatedMacroDto {
    const multiplier = this.calculateMultiplier(foodData, quantity, unit);

    const calculatedNutrients: USDANutrientDto = {
      calories: this.scale(foodData.nutrients.calories, multiplier),
      protein: this.scale(foodData.nutrients.protein, multiplier),
      carbs: this.scale(foodData.nutrients.carbs, multiplier),
      fats: this.scale(foodData.nutrients.fats, multiplier),
    };

    return {
      fdcId: foodData.fdcId,
      foodName: foodData.description,
      quantity,
      unit,
      calculatedNutrients
    };
  }

  /**
   * Aggregates multiple calculated items into a final meal summary.
   */
  summarizeMeal(items: CalculatedMacroDto[]): MealMacroSummaryDto {
    return items.reduce((summary, item) => {
      return {
        items: [...summary.items, item],
        totalCalories: summary.totalCalories + item.calculatedNutrients.calories,
        totalProtein: summary.totalProtein + item.calculatedNutrients.protein,
        totalCarbs: summary.totalCarbs + item.calculatedNutrients.carbs,
        totalFats: summary.totalFats + item.calculatedNutrients.fats,
      };
    }, {
      items: [] as CalculatedMacroDto[],
      totalCalories: 0,
      totalProtein: 0,
      totalCarbs: 0,
      totalFats: 0
    });
  }

  /**
   * Simple multiplier logic for MVP.
   * Logic: 
   * - If unit matches USDA serving unit (e.g., 'g'), calculate (quantity / servingSize).
   * - Otherwise, treat quantity as a raw multiplier of the reference serving.
   */
  private calculateMultiplier(foodData: USDAFoodResponseDto, quantity: number, unit: string): number {
    const userUnit = unit.toLowerCase();
    const usdaUnit = foodData.servingSizeUnit.toLowerCase();

    // If units match (e.g. both 'g' or 'ml'), we scale by weight/volume
    if (userUnit === usdaUnit || (userUnit === 'g' && usdaUnit === 'grams')) {
      return quantity / (foodData.servingSize || 100);
    }

    // Default: treat quantity as a direct multiplier of the USDA serving entry
    // Example: "2 eggs" where 1 egg is the USDA serving
    return quantity;
  }

  /**
   * Rounds values to 1 decimal place for consistent UI presentation.
   */
  private scale(baseValue: number, multiplier: number): number {
    const result = baseValue * multiplier;
    return Math.round(result * 10) / 10;
  }
}
