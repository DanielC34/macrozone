import { RawUSDAFoodItem, RawUSDANutrient } from './usda.types';
import { USDAFoodResponseDto, USDANutrientDto } from '../../../shared/types/dto/usda.dto';
import { USDA_NUTRIENT_IDS } from './usda.constants';

/**
 * USDA Adapter
 * Responsibility: Converts verbose and inconsistent USDA payloads into clean internal DTOs.
 */
export class USDAAdapter {
  static toFoodResponseDto(rawFood: RawUSDAFoodItem): USDAFoodResponseDto {
    const dataType = (rawFood as any).dataType || (rawFood as any).category || '';
    
    // In search results, nutrients are always per 100g/ml.
    // In details, it depends, but we normalize it in the service if needed.
    const isPer100g = true;

    let servingSize = rawFood.servingSize;
    let servingSizeUnit = rawFood.servingSizeUnit || 'g';

    // If servingSize is missing (common in search results), try to find it in household text
    if (!servingSize && (rawFood as any).householdServingFullText) {
      const householdText = (rawFood as any).householdServingFullText;
      // Look for "(50 g)" or "50 g" patterns
      const weightMatch = householdText.match(/(\d+(?:\.\d+)?)\s*(g|gram|ml)/i);
      if (weightMatch) {
        servingSize = parseFloat(weightMatch[1]);
        servingSizeUnit = weightMatch[2];
      }
    }

    return {
      fdcId: rawFood.fdcId,
      description: rawFood.description,
      nutrients: this.extractMacros(rawFood.foodNutrients),
      servingSize: servingSize || 100,
      servingSizeUnit: servingSizeUnit,
      baseUnit: isPer100g ? '100g' : (servingSizeUnit || 'serving'),
      isPer100g: isPer100g,
      category: dataType
    } as any;
  }

  /**
   * Extracts ONLY the primary macros (Calories, Protein, Fat, Carbs) from the nutrient array.
   */
  static extractMacros(nutrients: RawUSDANutrient[]): USDANutrientDto {
    const availableIds = nutrients.map(n => n.nutrientId || (n as any).nutrientNumber);
    console.log(`[Trace][Step 4] USDA Raw Nutrient IDs/Numbers: ${availableIds.join(', ')}`);

    const findValue = (id: number) => {
      // USDA Nutrient IDs can be numbers or strings ("nutrientNumber")
      const nutrient = nutrients.find(n => 
        n.nutrientId === id || 
        (n as any).nutrientId === id || 
        (n as any).nutrient?.id === id ||
        (n as any).nutrientNumber === String(id) ||
        (n as any).nutrientNumber === id
      );

      if (nutrient) {
        const value = nutrient.value !== undefined ? nutrient.value : (nutrient as any).amount;
        console.log(`[USDA Adapter] Found ID ${id}: ${value}`);
        return value || 0;
      }
      return 0;
    };

    const result = {
      calories: findValue(USDA_NUTRIENT_IDS.ENERGY_KCAL),
      protein: findValue(USDA_NUTRIENT_IDS.PROTEIN),
      carbs: findValue(USDA_NUTRIENT_IDS.CARBS),
      fats: findValue(USDA_NUTRIENT_IDS.FAT),
    };

    console.log(`[Trace][Step 4] Adapter Output:`, result);
    return result;
  }
}
