import { LogMealRequestDto, LogMealResponseDto } from '../dto/chat.dto';
import { LLMExtractionResultDto, ExtractedFoodDto } from '../dto/llm.dto';
import { FoodResolutionResultDto } from '../dto/resolution.dto';
import { USDAFoodResponseDto } from '../dto/usda.dto';
import { MealMacroSummaryDto, CalculatedMacroDto } from '../dto/calculation.dto';
import { MealLogDto } from '../dto/persistence.dto';

/**
 * Layer 1: LLM Extraction Service Interface
 */
export interface ILLMExtractionService {
  extract(input: string): Promise<LLMExtractionResultDto>;
}

/**
 * Layer 2: Food Resolution Service (Matching Engine) Interface
 */
export interface IFoodResolutionService {
  resolve(item: ExtractedFoodDto): Promise<FoodResolutionResultDto>;
}

/**
 * Layer 3: USDA Nutrition Service Interface
 */
export interface IUSDAService {
  getFoodData(fdcId: number): Promise<USDAFoodResponseDto>;
  search(query: string): Promise<any>; // Raw USDA search results
}

/**
 * Layer 4: Deterministic Calculation Service Interface
 */
export interface ICalculationService {
  calculateItem(foodData: USDAFoodResponseDto, quantity: number, unit: string): CalculatedMacroDto;
  summarizeMeal(items: CalculatedMacroDto[]): MealMacroSummaryDto;
}

/**
 * Layer 5: Persistence & Cache Service Interface
 */
export interface IPersistenceService {
  logMeal(meal: MealLogDto): Promise<void>;
  cacheFoodMapping(phrase: string, fdcId: number): Promise<void>;
  getCachedMapping(phrase: string): Promise<number | null>;
  getHistory(userId: string): Promise<MealLogDto[]>;
}

/**
 * API Route Handler Interface
 */
export interface IChatApiHandler {
  handleLogRequest(request: LogMealRequestDto): Promise<LogMealResponseDto>;
}
