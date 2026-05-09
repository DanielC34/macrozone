/**
 * DTO representing a single food entity extracted from natural language.
 * CONSTRAINT: Strictly extraction only. No nutrition data.
 */
export interface ExtractedFoodDto {
  food: string;      // e.g., "egg"
  quantity: number;  // e.g., 2
  unit: string;      // e.g., "large"
  modifiers?: string[]; // e.g., ["fried", "salted"]
  rawText: string;   // The snippet of text this was extracted from
}

/**
 * DTO wrapping the complete result of the LLM extraction process.
 */
export interface LLMExtractionResultDto {
  items: ExtractedFoodDto[];
  originalText: string;
  intent: 'log_food' | 'query_history' | 'unknown';
}
