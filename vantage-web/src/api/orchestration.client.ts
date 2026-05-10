import { LogMealRequestDto, LogMealResponseDto } from '../../shared/types/dto/chat.dto';

/**
 * Frontend API client for the Orchestration Layer.
 * CONSTRAINT: This is the ONLY service the frontend communicates with for logging.
 */
export class OrchestrationClient {
  private static readonly API_URL = '/api/log-meal';

  /**
   * Sends a natural language meal description to the backend pipeline.
   */
  static async sendMealLog(inputText: string, userId: string): Promise<LogMealResponseDto> {
    const request: LogMealRequestDto = {
      text: inputText,
      userId,
      timestamp: new Date().toISOString(),
    };

    try {
      const response = await fetch(this.API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Orchestration Client Error:', error);
      return {
        success: false,
        summary: { items: [], totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFats: 0 },
        resolutions: [],
        error: {
          message: error instanceof Error ? error.message : 'Unknown error occurred',
          code: 'CLIENT_ERROR',
        },
      };
    }
  }
}
