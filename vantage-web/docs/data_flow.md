# 📄 Vantage — End-to-End Data Flow Documentation

## 🧠 Overview

Vantage is a conversational macronutrient tracking system that converts natural language food input into deterministic nutritional data using a multi-layer backend pipeline.

The system is designed around strict separation of concerns:

* Understanding language (LLM)
* Resolving food meaning (Matching Engine)
* Fetching nutritional truth (USDA)
* Performing calculations (Deterministic Engine)
* Storing results (Persistence Layer)

The frontend does not perform any logic — it only sends input and displays results.

---

# 🔁 End-to-End Data Flow

## 1. User Input (Frontend)

The user enters a natural language food description:

> "2 eggs and toast"

Frontend responsibility:

* capture input text
* send request to backend
* display response

Example request:

```json
POST /api/log-meal
{
  "userId": "123",
  "inputText": "2 eggs and toast"
}
```

---

## 2. Orchestration Layer (System Controller)

The orchestration layer is the central coordinator of the system.

It receives raw input and executes the full backend pipeline in a strict order.

It does NOT perform any business logic itself.

---

## 3. LLM Extraction Layer

Purpose:
Convert natural language into structured food entities.

Example:

Input:

> "2 eggs and toast"

Output:

```json
[
  { "food": "egg", "quantity": 2 },
  { "food": "toast", "quantity": 1 }
]
```

Responsibility:

* interpret language
* extract food items and quantities

NOT responsible for:

* nutrition values
* food matching
* calculations

---

## 4. Food Matching Engine

Purpose:
Convert extracted food names into USDA-compatible food entries.

Example:

* "egg" → "egg, whole, raw"
* "toast" → "bread, toasted wheat"

This layer:

* normalizes food names
* generates candidate USDA matches
* selects best match using scoring system

Output:

```text
USDA-compatible food references
```

---

## 5. USDA Nutrition Service (Source of Truth)

Purpose:
Retrieve authoritative nutritional data.

Example:

Egg:

* 70 calories
* 6g protein
* 5g fat

Toast:

* 80 calories
* 3g protein
* 15g carbs

This layer:

* ONLY fetches data
* NEVER interprets or modifies meaning

---

## 6. Deterministic Calculation Engine

Purpose:
Perform mathematical calculations on USDA data.

Operations:

* scaling (e.g. 2 eggs = double values)
* aggregation (sum of all foods)

Example output:

```json
{
  "calories": 220,
  "protein": 15,
  "carbs": 15,
  "fat": 10
}
```

This layer:

* contains NO AI
* performs ONLY deterministic math

---

## 7. Persistence Layer (Database)

Purpose:
Store processed results for long-term use.

Stores:

* meal logs
* resolved food mappings
* USDA cache data

Enables:

* history tracking
* analytics
* performance optimization

---

## 8. Response to Frontend

Final structured response is returned:

```json
{
  "foods": [...],
  "totals": {
    "calories": 220,
    "protein": 15,
    "carbs": 15,
    "fat": 10
  }
}
```

Frontend then:

* displays results
* updates UI state
* shows meal history if needed

---

# 🧭 Full System Flow (Summary)

```text
User Input (Frontend)
        ↓
Orchestration Layer
        ↓
LLM Extraction (understand food)
        ↓
Matching Engine (resolve USDA food)
        ↓
USDA Service (nutrition truth)
        ↓
Calculation Engine (math)
        ↓
Persistence Layer (store data)
        ↓
Frontend (display result)
```

---

# 🧠 Key Architectural Principles

## 1. Strict Separation of Concerns

Each layer has ONE responsibility.

---

## 2. Deterministic Output

Given the same input, the system always produces the same result.

---

## 3. USDA is the Single Source of Truth

All nutrition values come from USDA only.

---

## 4. Orchestration is the Only Entry Point

Frontend NEVER calls internal services directly.

---

## 5. No Business Logic in Frontend

Frontend only handles:

* input
* output
* UI rendering

---

# 🚀 Purpose of This Document

This document serves as:

* system reference for developers
* architectural truth for AI agents
* onboarding guide for future contributors
* safeguard against architectural drift

---

If you want next step, we can now design:

👉 **Frontend Chat MVP architecture (how UI connects cleanly to this pipeline without breaking separation rules)**
