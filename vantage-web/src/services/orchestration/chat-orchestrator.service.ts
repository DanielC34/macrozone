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
 * Orchestration Layer
 * Responsibility: Coordinating the 5-layer pipeline from input to response.
 * Constraint: Follows the deterministic flow defined in architecture.md.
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
   * Execution Flow:
   * 1. LLM Extraction
   * 2. Food Resolution (Matching Engine)
   * 3. Authoritative Nutrition Retrieval
   * 4. Deterministic Calculation
   * 5. Persistence & Cache
   */
  async handleLogRequest(request: LogMealRequestDto): Promise<LogMealResponseDto> {
    try {
      // 1. Extraction (Layer 1)
      const extraction = await this.llmService.extract(request.text);

      const resolutionTraces: FoodResolutionResultDto[] = [];
      const calculatedItems: CalculatedMacroDto[] = [];

      // 2. Process each extracted item
      for (const extractedItem of extraction.items) {
        // a. Resolution (Layer 2)
        const resolution = await this.resolutionService.resolve(extractedItem);
        resolutionTraces.push(resolution);

        if (resolution.bestMatch) {
          // b. Authoritative Nutrition (Layer 3)
          const nutritionData = await this.usdaService.getFoodData(resolution.bestMatch.fdcId);

          // c. Calculation (Layer 4)
          const calculated = this.calculationService.calculateItem(
            nutritionData, 
            extractedItem.quantity, 
            extractedItem.unit
          );
          calculatedItems.push(calculated);
        }
      }

      // 3. Summarize Meal (Layer 4)
      const summary = this.calculationService.summarizeMeal(calculatedItems);

      // 4. Persistence (Layer 5)
      await this.persistenceService.logMeal({
        userId: request.userId,
        timestamp: request.timestamp,
        rawInput: request.text,
        summary: summary,
        resolutionTrace: resolutionTraces
      });

      // 5. Respond
      return {
        success: true,
        summary: summary,
        resolutions: resolutionTraces
      };

    } catch (error) {
      return {
        success: false,
        summary: { items: [], totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFats: 0 },
        resolutions: [],
        error: {
          message: (error as Error).message,
          code: 'PIPELINE_FAILURE'
        }
      };
    }
  }
}
