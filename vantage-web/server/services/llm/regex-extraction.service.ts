import { ILLMExtractionService } from '../../../shared/types/interfaces/services.interface';
import { LLMExtractionResultDto } from '../../../shared/types/dto/llm.dto';

/**
 * Fallback Extraction Service using Heuristics/Regex for MVP test cases.
 * Strictly implements the ILLMExtractionService interface.
 */
export class RegexExtractionService implements ILLMExtractionService {
  async extract(input: string): Promise<LLMExtractionResultDto> {
    console.log(`[Trace][Step 1] Raw Input: "${input}"`);
    const items: any[] = [];
    
    // Clean input
    const cleaned = input.toLowerCase().replace(/[.,!]/g, '').trim();
    
    // Split into segments by common connectors
    const segments = cleaned.split(/\s+and\s+|\s+with\s+|,\s*/);
    console.log(`[Trace][Step 1] Identified segments:`, segments);

    for (const segment of segments) {
      // Regex to find quantity, optional unit, and food name
      // Matches: "4 slices of bread", "2 eggs", "peanut butter", "1 tablespoon of oil"
      // Note: We use a more specific pattern to avoid greedy capture of quantities.
      const match = segment.match(/^(?:(\d+)\s+)?(?:(.*?)\s+of\s+)?(.+)$/i);
      
      if (match) {
        const quantity = match[1] ? parseInt(match[1]) : 1;
        const potentialUnit = match[2] || '';
        const food = match[3].trim();
        
        items.push({
          food,
          quantity,
          unit: potentialUnit
        });
      }
    }

    console.log(`[Trace][Step 1] Extracted items:`, items);

    return {
      success: true,
      items
    };
  }
}
