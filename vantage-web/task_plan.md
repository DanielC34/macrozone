# Task Plan: Vantage PWA

## Phase 1: Blueprint (B) [CURRENT]
- [x] Protocol 0: Initialization
- [x] Architecture Analysis & 5-Layer Definition
- [x] Food Resolution Pipeline Definition
- [ ] Define JSON Schemas for Multi-Candidate Resolution in `gemini.md`
- [ ] Approval: Get user approval for the Resolution Blueprint

## Phase 2: Link (L)
- [ ] Supabase Handshake: Verify Auth and RLS
- [ ] USDA API Handshake: Test search candidate retrieval
- [ ] LLM Handshake: Test Query Generation accuracy

## Phase 3: Architect (A)
- [ ] **Layer 1 (LLM)**: Build extraction & normalization service.
- [ ] **Layer 2 (Resolution System)**:
    - [ ] Build Query Generator.
    - [ ] Build Candidate Fetcher (Multi-result).
    - [ ] Build Scoring Engine (Semantic + Prep match).
    - [ ] Build Confidence Flagging logic.
- [ ] **Layer 3 (USDA)**: Build raw data retrieval tool.
- [ ] **Layer 4 (Calculation)**: Build deterministic math engine.
- [ ] **Layer 5 (Persistence)**: Schema for `food_resolutions` cache.

## Phase 4: Stylize (S)
- [ ] Chat-First UI with confidence indicators.
- [ ] Dashboard: "Look Fit" visualizations.

## Phase 5: Trigger (T)
- [ ] Deployment to Vercel/Netlify.
