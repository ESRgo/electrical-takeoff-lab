# Instructional & Interface Design

*TODO: fill in for this topic.*

## 1. Learning Design

- **Audience:** who this is for and what they already know.
- **Progression:** the four curriculum tiers (see `MILESTONES.md` and `vault/02_MOCs/`).
- **Mental models:** the diagrams or analogies every learner should leave with.

## 2. Visual Conventions

- Colors used for trade-specific meaning (conductor colors, pipe/duct systems, hazard levels).
- Diagram and symbol conventions, and the standard they follow.

## 3. Interactive UX Specification

- **Inputs:** every field, its unit, default, and valid range.
- **Outputs:** every result, its unit and display precision.
- **Warnings:** which rule checks raise warnings and what they cite.
- **Shareable state:** every input is encoded in the URL (`src/app/urlConfig.js`).

## 4. Accessibility & Theming

- Light and dark themes via tokens on `:root` / `[data-theme='light']` in `src/styles/main.css`.
- Layout works at phone width (Termux / mobile field use).
- Results use tabular numerals; warnings use `aria-live`.
