# Data Law: Vantage

## 1. JSON Data Schemas

### Layer 1 & 2: Food Resolution Input/Output
```json
{
  "raw_food_description": "string",
  "normalized_phrase": "string",
  "search_queries": ["string"],
  "candidates": [
    {
      "fdcId": "number",
      "description": "string",
      "score": "float",
      "match_metadata": {
        "semantic_score": "float",
        "prep_match": "boolean",
        "category_match": "boolean"
      }
    }
  ],
  "selected_fdc_id": "number",
  "confidence_level": "high | medium | low"
}
```

### Layer 4 & 5: macro_entry with Resolution Trace
```json
{
  "macro_entry": {
    "id": "bigint",
    "user_id": "uuid",
    "nutrients": {
      "calories": "float",
      "protein_g": "float",
      "carbs_g": "float",
      "fats_g": "float"
    },
    "resolution_trace": {
      "fdcId": "number",
      "confidence": "float",
      "was_user_confirmed": "boolean"
    }
  }
}
```

## Maintenance Log
- **[2026-05-02]**: Upgraded Layer 2 to a 5-step Food Resolution System.
- **[2026-05-02]**: Established Scoring Engine and Confidence Handling protocols.
