# Template Setup Checklist

Steps for turning a fresh copy of this template into a real project. Delete this file when you're done.

## 1. Fill in the placeholders

```bash
bash scripts/init-template.sh
```

It reads the owner and repository name from the `origin` remote (or asks), asks for a display title, and replaces `ESRgo`, `electrical-takeoff-lab` and `Electrical Takeoff Lab` in every tracked text file. Review the result with `git diff` and commit it.

## 2. Things a GitHub template does not copy

Run these once per new repository:

- [ ] **Branch protection:** merge once so the `branch-guard` check registers, then run `.github/scripts/apply-branch-protection.sh` (preview with `--dry-run`). See [.github/BRANCH_PROTECTION.md](.github/BRANCH_PROTECTION.md).
- [ ] **GitHub Pages:** Settings → Pages → Source: **GitHub Actions**. The `deploy-pages.yml` workflow publishes `dist/` on every push to `main`.
- [ ] **Private vulnerability reporting:** Settings → Code security → enable it, so the link in `SECURITY.md` works.
- [ ] **Labels** used by the issue forms and Dependabot: `bug`, `calculation`, `documentation`, `enhancement`, `dependencies`, `javascript`, `ci`.

  ```bash
  for l in calculation dependencies javascript ci; do gh label create "$l" 2>/dev/null || true; done
  ```
- [ ] **Local pre-push guard:** `git config core.hooksPath .githooks`
- [ ] **Social preview image** (optional): Settings → General → Social preview.

## 3. Replace the example content

- [x] `src/engine/engine.js` — replace the Ohm's law example with your topic's formulas. Keep it DOM-free.
- [x] `tests/engine.test.js` — replace the golden vectors with hand-checked worked examples.
- [x] `src/app/urlConfig.js`, `src/app/controller.js`, `index.html` — match your inputs and outputs. Keep DOM IDs in sync.
- [x] Root docs — fill in every section marked *TODO*: `README.md`, `ARCHITECTURE.md`, `DESIGN.md`, `GLOSSARY_OF_TERMS.md`, `CODE_REFERENCE.md`, `SOURCES.md`, `META-DATA.md`, `TAGS.md`, `MILESTONES.md`.
- [ ] Issue form dropdowns and the PR template scope list — rename the tiers.
- [ ] `vault/` — rename the four MOCs to your curriculum tiers and update `vault/.obsidian/bookmarks.json`.
- [x] `CLAUDE.md` — update the architecture section once your engine takes shape.
- [x] `CHANGELOG.md` — start the `[Unreleased]` log.
