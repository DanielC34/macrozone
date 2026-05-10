import { ILLMExtractionService } from '../../../shared/types/interfaces/services.interface';
import { LLMExtractionResultDto } from '../../../shared/types/dto/llm.dto';

/**
 * Layer 1: LLM Extraction Service
 * Responsibility: Natural language interpretation and entity extraction.
 * Constraint: No nutrition calculations or database calls.
 */
export class LLMExtractionService implements ILLMExtractionService {
  /**
   * Interprets conversational food input and extracts structured items.
   */
  async extract(input: string): Promise<LLMExtractionResultDto> {
    // TODO: Implement AI prompt and parsing logic
    throw new Error('Not implemented');
  }
}
