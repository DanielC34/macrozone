# Findings: Vantage PWA

## 1. Food Resolution System: Scoring Engine
The Scoring Engine (Step 4) will evaluate USDA candidates using a weighted formula:
- **Semantic Similarity (40%)**: String distance (Levenshtein) between canonical name and USDA description.
- **Category Match (30%)**: Alignment between food groups (e.g., Grain vs Dairy).
- **Preparation Match (20%)**: Keyword matching for "cooked", "raw", "fried", "toasted".
- **Unit Match (10%)**: Availability of user-specified units in USDA portion data.

## 2. Confidence Handling
- **High Confidence (>0.85)**: Automated match and log.
- **Medium Confidence (0.6 - 0.85)**: Automated match, marked as "Estimated".
- **Low Confidence (<0.6)**: Flag for user confirmation; use best fallback but notify user.

## 3. USDA Multi-Candidate Retrieval
- System will fetch the top 5 results from USDA `search` endpoint.
- Nutrition profiles for all 5 are retrieved to enable the Scoring Engine to evaluate based on nutrient density as a secondary heuristic if names are tied.

## 4. Technical Goal: Resilience
The system should never fail to return a value. For non-USDA-native items (e.g., highly regional dishes), the system will use the LLM to generate a "Synthetic Normalization" to the closest USDA whole-food approximation.
