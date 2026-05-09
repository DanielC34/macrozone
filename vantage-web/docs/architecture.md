# Vantage — Conversational Macronutrient Tracking System

## Project Overview

Vantage is a conversational macronutrient tracking application inspired by journaling-style nutrition experiences such as Journable.

The primary goal of the application is to reduce friction in nutritional tracking by allowing users to naturally describe what they ate through conversational input.

Example Inputs:

* "2 eggs and toast"
* "Chicken and rice after gym"
* "A bowl of nshima with beef stew"

The system interprets these natural language food descriptions and converts them into deterministic macronutrient calculations using USDA FoodData Central as the nutritional source of truth.

---

# Core Architectural Philosophy

The system is intentionally designed around strict separation of concerns.

Every subsystem has a single responsibility and is NOT allowed to perform work outside its defined boundary.

This architecture exists to ensure:

* maintainability
* scalability
* deterministic nutrition calculations
* reduced vendor lock-in
* lower long-term API costs
* modular extensibility
* reduced hallucination risk from AI systems

---

# System Design Principle

The application is NOT a simple “food search app.”

The application is a:

> Human Food Language → Structured Nutrition Truth Resolution System

The core engineering problem being solved is:

* interpreting messy human food descriptions
* resolving ambiguity
* mapping foods into structured nutrition datasets
* calculating deterministic macros reliably

---

# High-Level Backend Flow

```text
Frontend Chat Input
    ↓
API Route
    ↓
LLM Extraction Service
    ↓
Food Resolution + Matching Engine
    ↓
USDA Nutrition Service
    ↓
Deterministic Calculation Service
    ↓
Cache Layer
    ↓
Persistence Layer
    ↓
Frontend Response
```

---

# The 5-Layer Architecture

## Layer 1 — LLM Extraction Layer

### Responsibility

Convert natural language food descriptions into structured food entities.

### Input Example

```text
"I had 2 eggs and toast"
```

### Output Example

```json
[
  {
    "food": "egg",
    "quantity": 2,
    "unit": "large"
  },
  {
    "food": "toast",
    "quantity": 2,
    "unit": "slice"
  }
]
```

### This Layer IS Allowed To:

* interpret natural language
* extract foods
* extract quantities
* normalize phrasing into structured JSON

### This Layer MUST NOT:

* calculate calories
* estimate macros
* query USDA
* persist data
* perform calculations

### Important Principle

The LLM is ONLY an interpretation system.
It is NOT a nutrition truth source.

---

# Layer 2 — Food Resolution + Matching Engine

## Responsibility

Convert extracted food entities into USDA-compatible food concepts.

This is the core intelligence layer of the backend.

---

## Why This Layer Exists

Humans describe food inconsistently.

Example:

```text
"nshima"
```

USDA may instead store:

```text
"Cornmeal mush, cooked"
```

Direct matching is unreliable.

Therefore, an intermediary food resolution system is required.

---

# Internal Pipeline of the Matching Engine

## Step 1 — Food Normalization

Standardize food terminology.

Examples:

```text
eggs → egg
fries → french fries
toast → toasted bread
```

Purpose:

* remove pluralization
* standardize naming
* reduce search inconsistency

---

## Step 2 — Query Expansion

Generate multiple USDA-compatible search candidates.

Example:

```text
Input:
"nshima"

Expanded Queries:
- maize porridge cooked
- cornmeal mush cooked
- maize flour porridge
```

Purpose:

* bridge regional food terminology
* improve USDA candidate retrieval quality

---

## Step 3 — USDA Candidate Retrieval

The system retrieves multiple candidate foods from USDA.

Important:
The system NEVER assumes the first USDA result is correct.

Retrieve:

* top 5–10 candidates

Example:

```json
[
  { "description": "Cornmeal mush, cooked" },
  { "description": "Corn flour porridge" },
  { "description": "Cooked maize cereal" }
]
```

---

## Step 4 — Candidate Scoring

Each USDA candidate is scored.

Scoring factors include:

* name similarity
* food category similarity
* preparation similarity
* nutritional plausibility

Example:

```text
Cornmeal mush, cooked → 92
Cornbread → 51
Raw corn flour → 39
```

---

## Step 5 — Best Match Selection

The highest-scoring candidate is selected.

Example:

```json
{
  "matchedFood": "Cornmeal mush, cooked",
  "confidence": 0.84
}
```

---

## Step 6 — Confidence Thresholds

### High Confidence

```text
> 0.85
```

Use silently.

---

### Medium Confidence

```text
0.60–0.85
```

Use as estimated match.

---

### Low Confidence

```text
< 0.60
```

Potential future UX:

* ask user clarification
* suggest alternatives

MVP behavior:

* still proceed with best estimate
* avoid blocking logging flow

---

# Important Matching Engine Rules

The matching engine MUST:

* never hallucinate nutrition values
* never skip candidate scoring
* never assume direct USDA match correctness
* gracefully degrade under ambiguity
* prioritize approximate nutritional correctness over exact naming

---

# Layer 3 — USDA Nutrition Service

## Responsibility

Retrieve authoritative nutrition data from USDA FoodData Central.

USDA is the ONLY nutrition truth source for the MVP.

---

## This Layer IS Allowed To:

* search USDA
* fetch food nutrient data
* retrieve calories/macros

---

## This Layer MUST NOT:

* interpret natural language
* normalize food descriptions
* calculate totals
* infer food meaning

---

# Layer 4 — Deterministic Calculation Layer

## Responsibility

Perform all mathematical macro calculations.

Example:

```text
1 egg = 72 calories
2 eggs = 144 calories
```

---

## Important Rules

This layer:

* contains NO AI
* must be deterministic
* must always produce consistent outputs

---

# Layer 5 — Cache + Persistence Layer

## Responsibilities

* store user meal logs
* cache USDA results
* cache food mappings
* reduce repeated API calls
* improve performance

---

# Cache Types

## Food Mapping Cache

```text
"nshima" → "cornmeal mush cooked"
```

---

## USDA Nutrition Cache

```text
"cornmeal mush cooked" → nutrition data
```

---

## Future User Habit Cache

Potential future optimization:

* commonly logged foods
* user food preferences
* faster personalized matching

---

# Current Architectural Decisions

## Selected Nutrition Source

* USDA FoodData Central

Reasoning:

* free
* stable
* authoritative
* scalable long-term
* avoids expensive third-party nutrition API dependency

---

## Selected AI Strategy

LLM is used ONLY for:

* interpretation
* extraction
* structuring

NOT:

* nutrition truth
* calculations
* macro estimation

---

## Architectural Style

Modular Monolith

The system intentionally avoids:

* microservices
* distributed infrastructure
* event-driven complexity
* premature scaling systems

Reason:
The project is early-stage and optimized for maintainability and iteration speed.

---

# Current Backend Structure Direction

```text
/src
  /api
  /services
    /llm
    /food-resolution
    /usda
    /calculation
    /cache
    /persistence
  /types
  /utils
```

---

# Important Engineering Philosophy

The goal is NOT:

* perfect food ontology
* perfect AI nutrition understanding
* enterprise-scale infrastructure

The goal IS:

* reliable food logging
* deterministic macro calculations
* low-friction conversational UX
* maintainable architecture
* scalable foundations

---

# Current Development State

## Completed

* Architectural planning
* Layer responsibility definitions
* USDA decision
* Matching engine design
* Separation of concerns established

## Next Planned Step

Design the actual backend service contracts:

* request/response interfaces
* service method responsibilities
* internal data contracts
* API endpoint structure
* USDA service integration design
* persistence schema alignment
