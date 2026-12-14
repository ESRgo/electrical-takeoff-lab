# Instructional & Interface Design

## 1. Learning Design

- **Audience:** first- and second-year electrical apprentices and estimating students who can read basic plan symbols.
- **Progression:** count → check → takeoff → labor → compare. The counts start blank so the learner has to read the plan; **Check my counts** says *too many* or *too few* per item without giving the number; **Fill in answer key** is there for anyone who wants to move on.
- **Mental models:** an *assembly* (one symbol = a box, a device, a plate, a cable run and a labor unit), and a *condition factor* (the same work takes longer in finished walls).

## 2. Visual Conventions

- Plan symbols are simplified versions of common architectural electrical symbols: duplex receptacle (circle with two lines), GFCI (same, labelled GFI), S and S₃ switches, ceiling outlet (circled X), smoke alarm (circled SD). The legend sits beside the plan.
- The accent color marks symbols; walls use the text color; doorways are gaps in the wall.

## 3. Interactive UX Specification

| Input | Unit | Default | Valid range |
| :--- | :--- | :--- | :--- |
| Device counts (6) | each | 0 in the app (sample plan key in the engine defaults) | whole numbers ≥ 0 |
| Average cable run per device | ft | 15 | > 0 |
| Receptacle circuits / lighting circuits | each | 2 / 1 | whole numbers ≥ 0 |
| Home run length | ft | 35 | ≥ 0 |
| Waste allowance | % | 10 | 0–100 |
| Labor assumption A / B | condition | new construction / old work | one of `CONDITIONS` |

- **Outputs:** cable table (net ft, order ft, coils), material table (quantities), labor table (hours per item under A and B, totals) and the B − A difference in hours and percent.
- **Warnings:** missing receptacle or lighting home run (warn), an odd number of 3-way switches (info), waste under 5 % (info). The NEC 334.30 staple citation is shown under the material table.
- **Shareable state:** every input is encoded in the URL (`src/app/urlConfig.js`).

## 4. Accessibility & Theming

- Light and dark themes via tokens on `:root` / `[data-theme='light']` in `src/styles/main.css`.
- Layout works at phone width (Termux / mobile field use); wide tables scroll horizontally.
- Results use tabular numerals; warnings and the count check use `aria-live`.
