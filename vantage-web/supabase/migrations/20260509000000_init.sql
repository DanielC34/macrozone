-- Initial Schema for Vantage

-- 1. Meal Logs Table
CREATE TABLE IF NOT EXISTS public.meal_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    logged_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    raw_input TEXT NOT NULL,
    total_calories FLOAT NOT NULL DEFAULT 0,
    total_protein FLOAT NOT NULL DEFAULT 0,
    total_carbs FLOAT NOT NULL DEFAULT 0,
    total_fats FLOAT NOT NULL DEFAULT 0,
    food_items JSONB NOT NULL, -- Array of CalculatedMacroDto
    resolution_trace JSONB NOT NULL, -- Array of FoodResolutionResultDto
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Food Mapping Cache Table (Solwezi Rule)
CREATE TABLE IF NOT EXISTS public.food_mapping_cache (
    normalized_phrase TEXT PRIMARY KEY,
    fdc_id INTEGER NOT NULL,
    confidence_level TEXT NOT NULL,
    hit_count INTEGER DEFAULT 1,
    last_used_at TIMESTAMPTZ DEFAULT now()
);

-- 3. USDA Nutrition Cache Table
CREATE TABLE IF NOT EXISTS public.usda_cache (
    fdc_id INTEGER PRIMARY KEY,
    description TEXT NOT NULL,
    nutrients JSONB NOT NULL, -- USDANutrientDto
    raw_response JSONB NOT NULL, -- Full USDA response
    cached_at TIMESTAMPTZ DEFAULT now()
);

-- RLS Policies

-- Enable RLS on all tables
ALTER TABLE public.meal_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.food_mapping_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usda_cache ENABLE ROW LEVEL SECURITY;

-- Meal Logs: Users can only see/edit their own logs
CREATE POLICY "Users can manage their own meal logs" 
ON public.meal_logs 
FOR ALL 
USING (auth.uid() = user_id);

-- Cache tables: Readable by all authenticated users, but system-managed (no specific user ownership needed for common cache)
CREATE POLICY "Public cache is readable by authenticated users" 
ON public.food_mapping_cache 
FOR SELECT 
TO authenticated 
USING (true);

CREATE POLICY "Public cache is readable by authenticated users" 
ON public.usda_cache 
FOR SELECT 
TO authenticated 
USING (true);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_meal_logs_user_id ON public.meal_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_meal_logs_logged_at ON public.meal_logs(logged_at);

-- Utility Function for hit counting
CREATE OR REPLACE FUNCTION increment_mapping_hit(phrase_input TEXT)
RETURNS VOID AS $$
BEGIN
    UPDATE public.food_mapping_cache
    SET hit_count = hit_count + 1,
        last_used_at = now()
    WHERE normalized_phrase = phrase_input;
END;
$$ LANGUAGE plpgsql;
