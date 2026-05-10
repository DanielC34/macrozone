import { Request, Response } from 'express';
import { LogMealRequestDto, LogMealResponseDto } from '../../shared/types/dto/chat.dto';
import { ChatOrchestratorService } from '../services/orchestration/chat-orchestrator.service';
import { RegexExtractionService } from '../services/llm/regex-extraction.service';
import { FoodResolutionService } from '../services/food-resolution/resolution.service';
import { USDAService } from '../services/usda/usda.service';
import { CalculationService } from '../services/calculation/calculation.service';
import { PersistenceService } from '../services/persistence/persistence.service';

// Initialize services (In a larger app, this would be dependency injected)
const llmService = new RegexExtractionService();
const usdaService = new USDAService(process.env.USDA_API_KEY || 'DEMO_KEY');
const resolutionService = new FoodResolutionService(usdaService);
const calculationService = new CalculationService();
const persistenceService = new PersistenceService();

const orchestrator = new ChatOrchestratorService(
  llmService,
  resolutionService,
  usdaService,
  calculationService,
  persistenceService
);

export const logMealController = async (req: Request, res: Response) => {
  console.log(`[Controller] Incoming request: ${req.method} ${req.url}`);
  console.log(`[Controller] Headers:`, JSON.stringify(req.headers, null, 2));
  
  try {
    const payload: LogMealRequestDto = req.body;

    if (!payload.text || !payload.userId) {
      return res.status(400).json({
        success: false,
        summary: { items: [], totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFats: 0 },
        resolutions: [],
        error: { message: 'Missing required fields: text, userId', code: 'VALIDATION_ERROR' }
      });
    }

    const result: LogMealResponseDto = await orchestrator.handleLogRequest(payload);
    
    // Determine HTTP status based on success flag
    const status = result.success ? 200 : 500;
    
    res.status(status).json(result);
  } catch (error) {
    console.error('[Controller Error]', error);
    res.status(500).json({
      success: false,
      summary: { items: [], totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFats: 0 },
      resolutions: [],
      error: {
        message: 'Internal server error occurred.',
        code: 'INTERNAL_SERVER_ERROR'
      }
    });
  }
};
