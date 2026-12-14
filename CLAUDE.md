# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A trade-topic learning repository (__PROJECT_TITLE__) with two halves:
- **Knowledge layer:** Markdown reference docs at the root (`GLOSSARY_OF_TERMS.md`, `CODE_REFERENCE.md`, `SOURCES.md`, `TAGS.md`, etc.) plus a standalone Obsidian vault in `vault/` (open `vault/` itself in Obsidian; `vault/00_HOME.md` is the entry point).
- **Interactive web app:** a Vite single-page calculator (`index.html` → `src/main.js`).

If `TEMPLATE_SETUP.md` still exists, the project has not been set up from the template yet; `__PLACEHOLDER__` tokens are replaced by `scripts/init-template.sh`.

## Commands

```bash
npm install
npm run dev        # Vite dev server (port 5173)
npm run build      # production bundle -> dist/
npm run preview    # serve dist/ (port 4173)
npm test           # node --test tests/*.test.js
node --test --test-name-pattern="Golden vector" tests/engine.test.js   # single test
node --check src/engine/engine.js   # CI runs node --check on every .js in src/, tests/, scripts/
```

No linter is configured. Tests use the built-in `node:test` + `node:assert/strict`, with no test framework dependency.

## Architecture

```
src/main.js              imports CSS, calls initApp()
src/app/controller.js    DOM wiring only: read inputs -> Engine.solveAll() -> render; exposes window.TemplateEngine
src/app/urlConfig.js     URL query-string codec so any calculator state is a shareable link
src/engine/engine.js     pure, DOM-free math and rule checks (the module tests import)
```

Data flow: controller reads inputs → `Engine.solveAll(state)` → one result object (module results plus `warnings[]`) → renderers. Keep the engine pure and UI-agnostic; any new calculation goes there, never in the controller.

Engine conventions:
- Validate inputs at the boundary and throw `RangeError` rather than computing nonsense.
- Rule checks return their code citation as data; warnings carry `code`, `level`, `message`, `citation`.
- Every module gets at least one golden-vector test from a hand-checked worked example.

DOM IDs in `index.html` must stay in sync with `controller.js`.

## CI and repo rules

- `.github/workflows/ci.yml`: Node 20/22 syntax check + tests, Vite build, docs check (core docs must be non-empty; **relative Markdown links must resolve**, so broken links fail CI), and a secret-file audit. `deploy-pages.yml` publishes `dist/` to GitHub Pages on pushes to `main`.
- `main` is protected (PR + code-owner review, linear history). Work on `feature/**` branches; `.githooks/pre-push` (enable with `git config core.hooksPath .githooks`) blocks direct pushes to `main`.
- `branch-guard.yml` fails PR commits whose subject starts with `wip`/`fixup!`/`squash!` and warns on subjects > 72 chars.
- `CONTRIBUTING.md`: atomic commits (stage specific files, not `git add -A`), imperative subject ≤ 72 chars + one-line body, never amend/force-push shared branches, update `CHANGELOG.md` under `[Unreleased]`, cite exact code sections and add new references to `SOURCES.md`, use tags from `TAGS.md`, preserve safety disclaimers.
