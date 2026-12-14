# Electrical Takeoff Lab

[![CI](https://github.com/ESRgo/electrical-takeoff-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/ESRgo/electrical-takeoff-lab/actions/workflows/ci.yml)
[![Deploy GitHub Pages](https://github.com/ESRgo/electrical-takeoff-lab/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/ESRgo/electrical-takeoff-lab/actions/workflows/deploy-pages.yml)
[![Live app](https://img.shields.io/badge/live%20app-GitHub%20Pages-2ea44f?logo=github)](https://ESRgo.github.io/electrical-takeoff-lab/)
![Node](https://img.shields.io/badge/node-20%20%7C%2022-339933?logo=node.js&logoColor=white)
![Vite](https://img.shields.io/badge/built%20with-Vite-646CFF?logo=vite&logoColor=white)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

> Count devices on a sample floor plan, turn the counts into a material takeoff, and compare estimated labor hours under two installation assumptions.

**Live app:** [ESRgo.github.io/electrical-takeoff-lab](https://ESRgo.github.io/electrical-takeoff-lab/)

---

## Overview

An estimating exercise for electrical apprentices and estimating students. The learner counts the symbols on a sample residential floor plan, checks the counts against the plan's answer key, and watches the counts become a material list (cable, boxes, devices, plates, connectors, staples) and a labor estimate. Two labor assumptions run side by side, so the effect of installation conditions on the estimate is visible line by line.

The same engine powers the web app and the golden-vector tests, and the Obsidian vault in `vault/` holds the study notes and practice drills.

### Learning Objectives

- Read a floor plan and count receptacles, switches, lighting outlets and smoke alarms by symbol.
- Turn device counts into a material takeoff using assemblies, cable runs and a waste allowance.
- Explain how labor units and condition factors produce a labor estimate, and how the estimate changes between new work and old work.

---

## Core Formulas

| Quantity | Formula | Notes |
| :--- | :--- | :--- |
| Net cable, per type | $\sum (\text{count} \times \text{avg run}) + \text{circuits} \times \text{home run}$ | Each assembly names its cable type |
| Order cable | $\lceil \text{net} \times (1 + \text{waste}) \rceil$ ft, then whole 250 ft coils | Waste per cable type |
| Wire connectors | $\text{boxes} \times 3$ | Illustrative allowance |
| Staples | $\lceil \text{net cable} / 4.5 \rceil + \text{boxes}$ | NEC 334.30 spacing |
| Labor hours | $\sum (\text{count} \times \text{unit hours}) \times \text{condition factor}$ | Cable at 1.0 h per 100 ft |

Labor units, assemblies and condition factors are **illustrative training values**, not published labor units. See [CODE_REFERENCE.md](CODE_REFERENCE.md).

---

## Quick Start

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # golden-vector unit tests
npm run build   # production bundle in dist/
```

---

## Repository Map

| Document | Purpose |
| :--- | :--- |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System structure, calculation engine boundaries, and data flow |
| [DESIGN.md](DESIGN.md) | Instructional design, visual conventions, and UX specification |
| [GLOSSARY_OF_TERMS.md](GLOSSARY_OF_TERMS.md) | Authoritative definitions for this topic |
| [CODE_REFERENCE.md](CODE_REFERENCE.md) | Field reference for the code articles and standards this topic uses |
| [SOURCES.md](SOURCES.md) | Standards, textbooks, and references |
| [META-DATA.md](META-DATA.md) | Repository taxonomy, curriculum metadata, and versioning |
| [TAGS.md](TAGS.md) | Controlled tag registry for notes and Obsidian graphs |
| [MILESTONES.md](MILESTONES.md) | Development and curriculum roadmap |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Contribution workflow, verification rules, and commit discipline |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | Community standards and safety disclaimer |
| [SECURITY.md](SECURITY.md) | Supported versions and private vulnerability reporting |
| [CHANGELOG.md](CHANGELOG.md) | Chronological release log |
| [vault/00_HOME.md](vault/00_HOME.md) | Standalone Obsidian learning vault (open `vault/` directly in Obsidian) |

---

## Safety Notice

All formulas, code summaries, and example calculations in this repository are for **educational and reference purposes only**. Always verify work against the adopted code edition, local Authority Having Jurisdiction (AHJ) amendments, and manufacturer documentation.

---

## License

The code is released under the [MIT License](LICENSE). The license does not replace the [Safety Notice](#safety-notice).
