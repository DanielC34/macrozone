import { ICalculationService } from '../../../shared/types/interfaces/services.interface';
import { USDAFoodResponseDto, USDANutrientDto } from '../../../shared/types/dto/usda.dto';
import { CalculatedMacroDto, MealMacroSummaryDto } from '../../../shared/types/dto/calculation.dto';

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
    const safeQuantity = quantity || 1;
    const multiplier = this.calculateMultiplier(foodData, safeQuantity, unit);
    
    console.log(`[Calc] Multiplier for ${foodData.description}: ${multiplier} (Qty: ${safeQuantity}, Unit: ${unit})`);

    const calculatedNutrients: USDANutrientDto = {
      calories: this.scale(foodData.nutrients?.calories || 0, multiplier),
      protein: this.scale(foodData.nutrients?.protein || 0, multiplier),
      carbs: this.scale(foodData.nutrients?.carbs || 0, multiplier),
      fats: this.scale(foodData.nutrients?.fats || 0, multiplier),
    };

    return {
      fdcId: foodData.fdcId,
      foodName: foodData.description,
      quantity: safeQuantity,
      unit,
      calculatedNutrients
    };
  }

  /**
   * Aggregates multiple calculated items into a final meal summary.
   */
  summarizeMeal(items: CalculatedMacroDto[]): MealMacroSummaryDto {
    if (!items || items.length === 0) {
      return {
        items: [],
        totalCalories: 0,
        totalProtein: 0,
        totalCarbs: 0,
        totalFats: 0
      };
    }

    return items.reduce((summary, item) => {
      const nutrients = item.calculatedNutrients || { calories: 0, protein: 0, carbs: 0, fats: 0 };
      return {
        items: [...summary.items, item],
        totalCalories: this.round(summary.totalCalories + nutrients.calories),
        totalProtein: this.round(summary.totalProtein + nutrients.protein),
        totalCarbs: this.round(summary.totalCarbs + nutrients.carbs),
        totalFats: this.round(summary.totalFats + nutrients.fats),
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
   * Precise multiplier logic based on USDA reference bases.
   */
  private calculateMultiplier(foodData: USDAFoodResponseDto, quantity: number, unit: string): number {
    const normalize = (u: string) => (u || '').toLowerCase().replace(/s$/, '').trim();
    const userUnit = normalize(unit);
    const usdaUnit = normalize(foodData.servingSizeUnit);

    let totalGrams = 0;

    // 1. Calculate total weight in grams
    if (userUnit === 'g' || userUnit === 'gram') {
      totalGrams = quantity;
    } else if (userUnit === usdaUnit || userUnit === '') {
      // If units match or user didn't specify (e.g. "2 eggs"), 
      // we assume quantity is a multiplier of the USDA serving size.
      // Important: USDA servingSize is almost always the weight in grams.
      totalGrams = quantity * (foodData.servingSize || 100);
    } else {
      // Fallback: Treat quantity as a direct multiplier if we can't normalize
      // This is risky but better than returning 0.
      console.warn(`[Calc] Unit mismatch: "${unit}" vs "${foodData.servingSizeUnit}". Falling back to raw quantity.`);
      return quantity;
    }

    // 2. Scale based on the nutrient reference base
    if (foodData.isPer100g) {
      return totalGrams / 100;
    }

    // If nutrients were already per serving (rare in our current adapter config)
    return totalGrams / (foodData.servingSize || 100);
  }

  private scale(baseValue: number, multiplier: number): number {
    return this.round(baseValue * multiplier);
  }

  private round(val: number): number {
    return Math.round(val * 10) / 10;
  }
}
