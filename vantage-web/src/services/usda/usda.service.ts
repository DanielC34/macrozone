import { IUSDAService } from '../../types/interfaces/services.interface';
import { USDAFoodResponseDto } from '../../types/dto/usda.dto';
import { USDAAdapter } from './usda.adapter';
import { RawUSDAFoodItem, RawUSDASearchResponse } from './usda.types';
import { USDA_API_CONFIG } from './usda.constants';

/**
 * Layer 3: USDA Nutrition Service
 * Responsibility: Deterministic communication with USDA FoodData Central.
 * Isolates USDA-specific complexity and returns clean internal DTOs.
 */
export class USDAService implements IUSDAService {
  private readonly baseUrl = 'https://api.nal.usda.gov/fdc/v1';
  private readonly apiKey: string;

  constructor(apiKey: string = 'DEMO_KEY') {
    this.apiKey = apiKey;
  }

  /**
   * Searches for food candidates matching a query.
   * Returns multiple candidate items standardized via the adapter.
   */
  async search(query: string): Promise<USDAFoodResponseDto[]> {
    const url = `${this.baseUrl}/foods/search?api_key=${this.apiKey}&query=${encodeURIComponent(query)}&pageSize=${USDA_API_CONFIG.PAGE_SIZE}`;
    
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`USDA API Search failed: ${response.statusText}`);
      
      const data: RawUSDASearchResponse = await response.json();
      
      // Convert raw candidates into internal DTOs
      return data.foods.map(food => USDAAdapter.toFoodResponseDto(food));
    } catch (error) {
      console.error('USDA Search Error:', error);
      return [];
    }
  }

  /**
   * Retrieves full nutrient details for a specific food (FDC ID).
   */
  async getFoodData(fdcId: number): Promise<USDAFoodResponseDto> {
    const url = `${this.baseUrl}/food/${fdcId}?api_key=${this.apiKey}`;
    
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`USDA API Fetch failed: ${response.statusText}`);
      
      const rawFood: RawUSDAFoodItem = await response.json();
      return USDAAdapter.toFoodResponseDto(rawFood);
    } catch (error) {
      console.error(`USDA Fetch Error for FDC ID ${fdcId}:`, error);
      throw error;
    }
  }
}
