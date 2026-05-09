import { RawUSDAFoodItem, RawUSDANutrient } from './usda.types';
import { USDAFoodResponseDto, USDANutrientDto } from '../../types/dto/usda.dto';
import { USDA_NUTRIENT_IDS } from './usda.constants';

/**
 * USDA Adapter
 * Responsibility: Converts verbose and inconsistent USDA payloads into clean internal DTOs.
 */
export class USDAAdapter {
  /**
   * Converts a raw USDA food item into a clean USDAFoodResponseDto.
   */
  static toFoodResponseDto(rawFood: RawUSDAFoodItem): USDAFoodResponseDto {
    return {
      fdcId: rawFood.fdcId,
      description: rawFood.description,
      nutrients: this.extractMacros(rawFood.foodNutrients),
      servingSize: rawFood.servingSize || 100, // Default to 100 if missing (common in SR Legacy)
      servingSizeUnit: rawFood.servingSizeUnit || 'g',
      baseUnit: `${rawFood.servingSize || 100}${rawFood.servingSizeUnit || 'g'}`
    };
  }

  /**
   * Extracts ONLY the primary macros (Calories, Protein, Fat, Carbs) from the nutrient array.
   */
  static extractMacros(nutrients: RawUSDANutrient[]): USDANutrientDto {
    const findValue = (id: number) => 
      nutrients.find(n => n.nutrientId === id)?.value || 0;

    return {
      calories: findValue(USDA_NUTRIENT_IDS.ENERGY_KCAL),
      protein: findValue(USDA_NUTRIENT_IDS.PROTEIN),
      carbs: findValue(USDA_NUTRIENT_IDS.CARBS),
      fats: findValue(USDA_NUTRIENT_IDS.FAT),
    };
  }
}
