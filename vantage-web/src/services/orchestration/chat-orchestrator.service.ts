import { 
  ILLMExtractionService, 
  IFoodResolutionService, 
  IUSDAService, 
  ICalculationService, 
  IPersistenceService,
  IChatApiHandler
} from '../../types/interfaces/services.interface';
import { LogMealRequestDto, LogMealResponseDto } from '../../types/dto/chat.dto';
import { CalculatedMacroDto } from '../../types/dto/calculation.dto';
import { FoodResolutionResultDto } from '../../types/dto/resolution.dto';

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
    console.log(`[Orchestrator] Starting pipeline for User: ${request.userId}`);
    console.log(`[Orchestrator] Input: "${request.text}"`);

    try {
      // Step 1: LLM Extraction Service
      console.log(`[Orchestrator] Step 1: Extracting food items via LLM...`);
      const extraction = await this.llmService.extract(request.text);
      console.log(`[Orchestrator] Extracted ${extraction.items.length} items.`);

      const resolutionTraces: FoodResolutionResultDto[] = [];
      const calculatedItems: CalculatedMacroDto[] = [];

      // Step 2 & 3 & 4: Food Resolution, USDA Retrieval, and Calculation per item
      for (const extractedItem of extraction.items) {
        console.log(`[Orchestrator] Processing item: "${extractedItem.food}"`);

        // Step 2: Food Matching Engine
        console.log(`[Orchestrator] Step 2: Resolving match for "${extractedItem.food}"...`);
        const resolution = await this.resolutionService.resolve(extractedItem);
        resolutionTraces.push(resolution);

        if (!resolution.bestMatch) {
          console.warn(`[Orchestrator] No USDA match found for "${extractedItem.food}".`);
          continue;
        }
        console.log(`[Orchestrator] Matched to: "${resolution.bestMatch.description}" (FDC: ${resolution.bestMatch.fdcId})`);

        // Step 3: USDA Service Retrieval
        console.log(`[Orchestrator] Step 3: Retrieving nutrition data for FDC ${resolution.bestMatch.fdcId}...`);
        const nutritionData = await this.usdaService.getFoodData(resolution.bestMatch.fdcId);

        // Step 4: Calculation Engine (Item Level)
        console.log(`[Orchestrator] Step 4: Computing macros for "${extractedItem.food}"...`);
        const calculated = this.calculationService.calculateItem(
          nutritionData, 
          extractedItem.quantity, 
          extractedItem.unit
        );
        calculatedItems.push(calculated);
      }

      // Step 4: Calculation Engine (Meal Level)
      console.log(`[Orchestrator] Step 4b: Summarizing meal totals...`);
      const summary = this.calculationService.summarizeMeal(calculatedItems);

      // Step 5: Persistence Service
      console.log(`[Orchestrator] Step 5: Persisting meal log to database...`);
      await this.persistenceService.logMeal({
        userId: request.userId,
        timestamp: request.timestamp,
        rawInput: request.text,
        summary: summary,
        resolutionTrace: resolutionTraces
      });
      
      // Step 5b: Cache high-confidence mappings (Solwezi Rule)
      for (const res of resolutionTraces) {
        if (res.bestMatch && res.confidence === 'high') {
          await this.persistenceService.cacheFoodMapping(res.resolved.canonicalName, res.bestMatch.fdcId);
        }
      }

      console.log(`[Orchestrator] Step 6: Pipeline complete. Success.`);

      // Step 6: Response Assembly
      return {
        success: true,
        summary: summary,
        resolutions: resolutionTraces
      };

    } catch (error) {
      console.error(`[Orchestrator] Pipeline failed:`, error);
      return {
        success: false,
        summary: { items: [], totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFats: 0 },
        resolutions: [],
        error: {
          message: (error as Error).message,
          code: 'PIPELINE_ERROR'
        }
      };
    }
  }
}
