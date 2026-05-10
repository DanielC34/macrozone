import { IUSDAService, ServiceResult } from '../../../shared/types/interfaces/services.interface';
import { USDAFoodResponseDto } from '../../../shared/types/dto/usda.dto';
import { USDAAdapter } from './usda.adapter';
import { USDA_API_CONFIG } from './usda.constants';

/**
 * Layer 3: USDA Nutrition Service
 * Responsibility: Deterministic communication with USDA FoodData Central.
 * Isolates USDA-specific complexity and returns clean internal DTOs.
 */
export class USDAService implements IUSDAService {
  private readonly BASE_URL = 'https://api.nal.usda.gov/fdc/v1';
  private readonly apiKey: string;

  constructor(apiKey: string = 'DEMO_KEY') {
    this.apiKey = apiKey;
  }

  /**
   * Retrieves full nutrient details for a specific food (FDC ID).
   */
  async getFoodData(fdcId: number): Promise<ServiceResult<USDAFoodResponseDto>> {
    const url = `${this.BASE_URL}/food/${fdcId}?api_key=${this.apiKey}`;
    
    let attempts = 0;
    const maxAttempts = 3;
    
    while (attempts < maxAttempts) {
      try {
        console.log(`[USDA] [getFoodData] Fetching (Attempt ${attempts + 1}): ${url}`);
        const response = await fetch(url);
        
        if (response.status === 429) {
          console.warn(`[USDA] Rate limited (429). Retrying after backoff...`);
          await new Promise(resolve => setTimeout(resolve, 2000 * (attempts + 1)));
          attempts++;
          continue;
        }

        if (!response.ok) {
          const body = await response.text().catch(() => 'N/A');
          console.error(`[USDA] Fetch failed: ${response.status} ${response.statusText}`, body);
          return {
            success: false,
            data: {} as USDAFoodResponseDto,
            error: `USDA_FETCH_FAILED`,
            meta: { status: response.status, statusText: response.statusText }
          };
        }
        
        const data = await response.json();
        const dto = USDAAdapter.toFoodResponseDto(data);

        return {
          success: true,
          data: dto
        };
      } catch (error) {
        console.error(`[USDA] Error for FDC ID ${fdcId}:`, error);
        attempts++;
        if (attempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 1000 * attempts));
          continue;
        }
        return {
          success: false,
          data: {} as USDAFoodResponseDto,
          error: 'INVALID_RESPONSE'
        };
      }
    }
    
    return {
      success: false,
      data: {} as USDAFoodResponseDto,
      error: 'MAX_ATTEMPTS_REACHED'
    };
  }

  /**
   * Searches for food candidates matching a query.
   */
  async search(query: string): Promise<ServiceResult<USDAFoodResponseDto[]>> {
    const url = `${this.BASE_URL}/foods/search?api_key=${this.apiKey}&query=${encodeURIComponent(query)}&pageSize=${USDA_API_CONFIG.PAGE_SIZE}`;
    
    let attempts = 0;
    const maxAttempts = 3;

    while (attempts < maxAttempts) {
      try {
        console.log(`[USDA] [search] Fetching (Attempt ${attempts + 1}): ${url}`);
        const response = await fetch(url);

        if (response.status === 429) {
          console.warn(`[USDA] Rate limited (429). Retrying...`);
          await new Promise(resolve => setTimeout(resolve, 2000 * (attempts + 1)));
          attempts++;
          continue;
        }

        if (!response.ok) {
          return {
            success: false,
            data: [],
            error: 'USDA_FETCH_FAILED',
            meta: { status: response.status }
          };
        }
        
        const data = await response.json();
        const results = (data.foods || []).map((f: any) => USDAAdapter.toFoodResponseDto(f));

        return {
          success: true,
          data: results
        };
      } catch (error) {
        console.error(`[USDA] Search Error for "${query}":`, error);
        attempts++;
        if (attempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 1000 * attempts));
          continue;
        }
        return {
          success: false,
          data: [],
          error: 'INVALID_RESPONSE'
        };
      }
    }
    
    return {
      success: false,
      data: [],
      error: 'MAX_ATTEMPTS_REACHED'
    };
  }
}
