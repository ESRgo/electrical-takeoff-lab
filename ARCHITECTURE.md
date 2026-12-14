# System & Learning Repository Architecture

This document defines the structure of `electrical-takeoff-lab`, separating **authoritative knowledge**, **deterministic calculation logic**, and **presentation** (Markdown/Obsidian and the interactive web UI).

---

## High-Level Layers

```mermaid
flowchart TD
    A["Knowledge Layer (Markdown + code/standard specs)"] --> B["Domain Schema (inputs, units, rule tables)"]
    B --> C["Pure Calculation Engine (stateless math & rule checks)"]
    C --> D["Interactive Web Calculator"]
    C --> E["Golden-vector unit tests"]
    A --> F["Obsidian Vault (MOCs, concepts, drills)"]
```

---

## 1. Knowledge Layer

All technical content is plain-text, version-controlled Markdown so it stays readable offline, diffable in Git, and portable into Obsidian:

- **Reference notes:** `README.md`, `GLOSSARY_OF_TERMS.md`, `CODE_REFERENCE.md`, `SOURCES.md`.
- **Taxonomy & governance:** `META-DATA.md`, `TAGS.md`, `MILESTONES.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `CHANGELOG.md`.

---

## 2. Calculation Engine Boundaries

The engine (`src/engine/engine.js`) must remain **pure, deterministic, and UI-agnostic** so the same formulas power unit tests and the browser.

### Modules

All modules live in `src/engine/engine.js`; the sample plans are data in `src/engine/plans.js`. `src/app/planView.js` draws a plan as SVG and does no math.

| Module | Inputs | Outputs | Invariants & Validation |
| :--- | :--- | :--- | :--- |
| `countPlan` | `planId` | count per item | Counts come from the plan's symbol list, so the drawing and the key can't disagree |
| `checkCounts` | `planId`, learner counts | per-item `expected`, `entered`, `ok`; `allCorrect` | Unknown plan throws `RangeError` |
| `takeoffCable` | counts, `avgRunFt`, circuits, `homeRunFt`, `wastePct` | per cable type `netFt`, `orderFt`, `coils` | Order feet rounded up after removing float noise |
| `takeoffMaterials` | counts, cable result | material rows, `boxes`, `stapleCitation` | Citation returned as data |
| `estimateLabor` | counts, cable result, `conditionId` | per-item hours, `totalHours` | Condition must exist in `CONDITIONS` |
| `solveAll` | all inputs | everything above plus `comparison` and `warnings[]` | Counts are whole numbers ≥ 0; run > 0; waste 0–100 % |

---

## 3. Data Flow & Unit Discipline

1. **Single entry point:** `solveAll(input)` merges defaults, runs every module, and returns one result object plus `warnings[]`.
2. **Unit normalization:** convert inputs to base units at the engine boundary; format for display only in the presentation layer.
3. **Citations as data:** every code-based result returns the exact section/table so learners can verify the rule directly.

---

## 4. Verification Strategy

- **Golden test vectors:** validate engine outputs against published textbook problems and hand-checked worked examples (`tests/engine.test.js`).
- **Boundary tests:** invalid inputs must throw, not compute.
- **Zero-secret & clean Git policy:** no credentials in the repo; atomic, single-concern commits.
