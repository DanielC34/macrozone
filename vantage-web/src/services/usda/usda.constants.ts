/**
 * USDA FoodData Central Nutrient IDs
 * These are the authoritative IDs used by the USDA API.
 * The rest of the application should never depend on these raw IDs.
 */
export const USDA_NUTRIENT_IDS = {
  PROTEIN: 1003,
  FAT: 1004,
  CARBS: 1005,
  ENERGY_KCAL: 1008,
} as const;

/**
 * Default search parameters for the USDA API.
 */
export const USDA_API_CONFIG = {
  PAGE_SIZE: 10,
  DATA_TYPES: ['Foundation', 'SR Legacy', 'Survey (FNDDS)'],
} as const;
