import { 
  ILLMExtractionService, 
  IFoodResolutionService, 
  IUSDAService, 
  ICalculationService, 
  IPersistenceService,
  IChatApiHandler
} from '../../../shared/types/interfaces/services.interface';
import { LogMealRequestDto, LogMealResponseDto } from '../../../shared/types/dto/chat.dto';
import { CalculatedMacroDto } from '../../../shared/types/dto/calculation.dto';
import { FoodResolutionResultDto } from '../../../shared/types/dto/resolution.dto';

/**
 * Layer 6: Orchestration Layer
 * Responsibility: Coordinating ALL backend services into a single deterministic pipeline.
 * 
 * Follows the strict order: LLM -> Matching -> USDA -> Calculation -> Persistence.
 */
export class ChatOrchestratorService implements IChatApiHandler {
  constructor(
    private llmService: ILLMExtractionService,
    private resolutionService: IFoodResolutionService,
    private usdaService: IUSDAService,
    private calculationService: ICalculationService,
    private persistenceService: IPersistenceService
  ) {}

  /**
   * Main entry point for the conversational food logging pipeline.
   * Maps to the 'processMeal' logic requested in architecture.
   */
  async handleLogRequest(request: LogMealRequestDto): Promise<LogMealResponseDto> {
    console.log(`[Orchestrator] Starting pipeline. Full Request:`, JSON.stringify(request, null, 2));

    try {
      // Step 1: LLM Extraction Service (Internal - fail loud)
      console.log(`[Orchestrator] [Step 1] Extracting food items...`);
      const extraction = await this.llmService.extract(request.text);
      console.log(`[Orchestrator] [Step 1] Extracted ${extraction.items.length} items.`);

      if (extraction.items.length === 0) {
        return {
          success: false,
          summary: { items: [], totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFats: 0 },
          resolutions: [],
          error: { message: 'No food items could be identified.', code: 'NO_ITEMS_EXTRACTED' }
        };
      }

      const resolutionTraces: FoodResolutionResultDto[] = [];
      const calculatedItems: CalculatedMacroDto[] = [];

      // Step 2 & 3 & 4: Food Resolution, USDA Retrieval, and Calculation per item
      for (const extractedItem of extraction.items) {
        console.log(`[Orchestrator] Processing: "${extractedItem.food}"`);

        // Step 2: Food Matching Engine (Internal - fail loud)
        console.log(`[Orchestrator] [Step 2] Resolving match for "${extractedItem.food}"...`);
        const resolution = await this.resolutionService.resolve(extractedItem);
        resolutionTraces.push(resolution);

        if (!resolution.bestMatch) {
          console.warn(`[Orchestrator] [Step 2] No match found for "${extractedItem.food}".`);
          continue;
        }
        
        // Step 3: USDA Service Retrieval (External Boundary - handle ServiceResult)
        console.log(`[Orchestrator] [Step 3] Retrieving nutrition for FDC ${resolution.bestMatch.fdcId}...`);
        const usdaResult = await this.usdaService.getFoodData(resolution.bestMatch.fdcId);

        let foodData: USDAFoodResponseDto;

        if (usdaResult.success) {
          foodData = usdaResult.data;
          console.log(`[Accuracy Trace] Matched: "${foodData.description}" (FDC: ${foodData.fdcId})`);
        } else {
          console.warn(`[Orchestrator] [Step 3] Detail fetch failed (${usdaResult.error}). Falling back to search result data.`);
          // Use the data already present in the candidate match
          foodData = {
            fdcId: resolution.bestMatch.fdcId,
            description: resolution.bestMatch.description,
            nutrients: resolution.bestMatch.nutrients,
            servingSize: resolution.bestMatch.servingSize,
            servingSizeUnit: resolution.bestMatch.servingSizeUnit,
            isPer100g: resolution.bestMatch.isPer100g,
            category: resolution.bestMatch.category
          };
          console.log(`[Accuracy Trace] [FALLBACK] Matched: "${foodData.description}" (FDC: ${foodData.fdcId})`);
        }

        console.log(`[Accuracy Trace] Base: ${foodData.isPer100g ? '100g' : 'Serving'}, Serving: ${foodData.servingSize}${foodData.servingSizeUnit}`);
        console.log(`[Accuracy Trace] Macros: ${foodData.nutrients.calories} kcal, P: ${foodData.nutrients.protein}g, C: ${foodData.nutrients.carbs}g, F: ${foodData.nutrients.fats}g`);

        // Step 4: Calculation Engine (Internal - fail loud)
        const calculated = this.calculationService.calculateItem(
          foodData, 
          extractedItem.quantity, 
          extractedItem.unit
        );
        calculatedItems.push(calculated);
      }

      // Step 4b: Calculation Engine (Meal Level)
      console.log(`[Orchestrator] [Step 4b] Summarizing meal totals...`);
      const summary = this.calculationService.summarizeMeal(calculatedItems);

      // Step 5: Persistence Service (External Boundary - handle ServiceResult)
      console.log(`[Orchestrator] [Step 5] Persisting meal log...`);
      const persistResult = await this.persistenceService.logMeal({
        userId: request.userId,
        timestamp: request.timestamp,
        rawInput: request.text,
        summary: summary,
        resolutionTrace: resolutionTraces
      });

      if (!persistResult.success) {
        console.warn(`[Orchestrator] [Step 5] Persistence failed (non-critical):`, persistResult.error);
      }
      
      // Step 5b: Cache high-confidence mappings
      for (const res of resolutionTraces) {
        if (res.bestMatch && res.confidence === 'high') {
          await this.persistenceService.cacheFoodMapping(res.resolved.canonicalName, res.bestMatch.fdcId);
        }
      }

      console.log(`[Orchestrator] Pipeline complete. Items processed: ${calculatedItems.length}/${extraction.items.length}`);

      return {
        success: true,
        summary: summary,
        resolutions: resolutionTraces
      };

    } catch (error) {
      console.error(`[Orchestrator] CRITICAL PIPELINE FAILURE:`);
      console.dir(error, { depth: null });
      return {
        success: false,
        summary: { items: [], totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFats: 0 },
        resolutions: [],
        error: {
          message: error instanceof Error ? error.message : 'An unexpected error occurred in the pipeline',
          code: 'PIPELINE_ERROR'
        }
      };
    }
  }
}
