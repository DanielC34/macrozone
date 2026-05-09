# Project Constitution: Vantage

## 1. Tech Stack
- **Frontend**: React, TypeScript, Vite.
- **Styling**: Tailwind CSS 4.0 (Dark Mode "Look Fit").
- **State**: Zustand.
- **Backend**: Supabase (Postgres, Auth, Edge Functions).
- **Nutrition Source**: USDA FoodData Central (Authoritative Truth).
- **LLM**: Gemini/OpenAI (Interpretation & Query Generation ONLY).

## 2. Strict Architecture Rules (The 5-Layer Build)

### Layer 1: LLM (Interpretation ONLY)
- **Responsibility**: Extract food items and quantities. Extract intent.
- **Constraint**: NO nutrition data retrieval.

### Layer 2: Food Resolution System (Resolution ONLY)
This is a required core subsystem. It MUST follow the 5-step pipeline:
1. **Normalize Input**: Convert to canonical phrases.
2. **Query Generation**: Generate 1-3 USDA candidate search queries.
3. **Candidate Retrieval**: Fetch multiple USDA candidates with nutrition profiles.
4. **Scoring Engine**: Algorithmic selection based on semantic, category, and preparation similarity.
5. **Confidence Handling**: Flag low-confidence matches for user verification.

### Layer 3: USDA API (Data Provider ONLY)
- **Responsibility**: Pure data retrieval for specific candidates.

### Layer 4: Calculation (Deterministic Logic ONLY)
- **Responsibility**: Multiply USDA values by quantities. 100% deterministic.

### Layer 5: Persistence + Cache (Storage ONLY)
- **Responsibility**: Store logs, cache successful resolutions, and save scoring metadata.

## 3. The Solwezi Rule (Offline-First)
- All successful resolutions (Food Description -> USDA fdcId) must be cached to avoid redundant API calls and enable offline lookup.

## 4. UI Style: "Look Fit"
- Minimalist, high-performance, dark mode with neon accents.
