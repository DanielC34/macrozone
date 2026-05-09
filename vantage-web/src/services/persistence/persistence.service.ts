import { IPersistenceService } from '../../types/interfaces/services.interface';
import { MealLogDto } from '../../types/dto/persistence.dto';
import { supabase } from '../../utils/supabase';

/**
 * Layer 5: Persistence Service
 * Responsibility: Passive storage and retrieval of already-processed data via Supabase.
 * Constraint: Strictly storage. No calculations or matching logic.
 */
export class PersistenceService implements IPersistenceService {
  /**
   * Stores a completed meal log in the 'meal_logs' table.
   */
  async logMeal(meal: MealLogDto): Promise<void> {
    const { error } = await supabase
      .from('meal_logs')
      .insert({
        user_id: meal.userId,
        logged_at: meal.timestamp,
        raw_input: meal.rawInput,
        total_calories: meal.summary.totalCalories,
        total_protein: meal.summary.totalProtein,
        total_carbs: meal.summary.totalCarbs,
        total_fats: meal.summary.totalFats,
        food_items: meal.summary.items, // JSONB
        resolution_trace: meal.resolutionTrace // JSONB
      });

    if (error) {
      console.error('Error saving meal log:', error);
      throw new Error(`Failed to save meal log: ${error.message}`);
    }
  }

  /**
   * Retrieves meal history for a specific user.
   */
  async getHistory(userId: string): Promise<MealLogDto[]> {
    const { data, error } = await supabase
      .from('meal_logs')
      .select('*')
      .eq('user_id', userId)
      .order('logged_at', { ascending: false });

    if (error) {
      console.error('Error fetching meal history:', error);
      throw new Error(`Failed to fetch history: ${error.message}`);
    }

    // Map database rows back to DTOs
    return data.map(row => ({
      id: row.id,
      userId: row.user_id,
      timestamp: row.logged_at,
      rawInput: row.raw_input,
      summary: {
        items: row.food_items,
        totalCalories: row.total_calories,
        totalProtein: row.total_protein,
        totalCarbs: row.total_carbs,
        totalFats: row.total_fats
      },
      resolutionTrace: row.resolution_trace
    }));
  }

  /**
   * Implementation of the Solwezi Rule mapping cache.
   */
  async cacheFoodMapping(phrase: string, fdcId: number): Promise<void> {
    const { error } = await supabase
      .from('food_mapping_cache')
      .upsert({
        normalized_phrase: phrase,
        fdc_id: fdcId,
        confidence_level: 'high', // System-confirmed matches are high confidence
        last_used_at: new Date().toISOString()
      }, { onConflict: 'normalized_phrase' });

    if (error) {
      console.warn('Error caching food mapping:', error);
    }
  }

  /**
   * Retrieves a cached mapping if it exists.
   */
  async getCachedMapping(phrase: string): Promise<number | null> {
    const { data, error } = await supabase
      .from('food_mapping_cache')
      .select('fdc_id')
      .eq('normalized_phrase', phrase)
      .single();

    if (error || !data) return null;

    // Update hit count asynchronously (fire and forget for performance)
    supabase.rpc('increment_mapping_hit', { phrase_input: phrase });

    return data.fdc_id;
  }
}
