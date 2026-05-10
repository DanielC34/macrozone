import { LogMealRequestDto, LogMealResponseDto } from '../dto/chat.dto';
import { LLMExtractionResultDto, ExtractedFoodDto } from '../dto/llm.dto';
import { FoodResolutionResultDto } from '../dto/resolution.dto';
import { USDAFoodResponseDto } from '../dto/usda.dto';
import { MealMacroSummaryDto, CalculatedMacroDto } from '../dto/calculation.dto';
import { MealLogDto } from '../dto/persistence.dto';

/**
 * Standard structured response for service boundaries.
 */
export interface ServiceResult<T> {
  success: boolean;
  data: T;
  error?: string;
  meta?: any;
}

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
  getFoodData(fdcId: number): Promise<ServiceResult<USDAFoodResponseDto>>;
  search(query: string): Promise<ServiceResult<USDAFoodResponseDto[]>>;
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
  logMeal(meal: MealLogDto): Promise<ServiceResult<void>>;
  cacheFoodMapping(phrase: string, fdcId: number): Promise<ServiceResult<void>>;
  getCachedMapping(phrase: string): Promise<number | null>;
  getHistory(userId: string): Promise<MealLogDto[]>;
}

/**
 * API Route Handler Interface
 */
export interface IChatApiHandler {
  handleLogRequest(request: LogMealRequestDto): Promise<LogMealResponseDto>;
}
