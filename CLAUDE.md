# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this
repository. `README.md` covers structure/commands/deployment in more depth — this file adds
AI-assistant-specific operating notes that aren't there.

## What this is

The public landing page for Xibalba Solutions LLC, at `xibalbatechsol.github.io` — a
client-facing business page introducing Xibalba Shield, Integrity Core, and Xibalba Cortex, not
a developer or investor deck. Static HTML/CSS/JS, no framework, no build step for the page
itself. Deployed via GitHub Pages, building automatically from `main` branch root.

## Before touching anything deploy-related: read `HANDOFF.md` first

**GitHub Pages builds have been broken since ~2026-07-02.** `node_modules/` and `venv/` are
committed to `main` (2,380+ tracked files under `node_modules` alone), which chokes GitHub's
legacy Jekyll builder. `HANDOFF.md` has the fix already staged (`git rm -r --cached node_modules
venv` + a `.gitignore` entry) but it has not been executed. If you're asked to fix the deploy, or
you notice Pages builds failing, this is almost certainly why — check `HANDOFF.md` before
diagnosing from scratch.

Do not re-add `node_modules/` or `venv/` to git. If you run `npm install` or create a Python
venv locally for QA tooling, confirm `.gitignore` actually excludes them before committing
anything — don't assume it does given the current tracked state.

## Structure — assistant-relevant notes

- `index.html` / `style.css` / `script.js` — the only files meant to be hand-edited for the
  landing page itself.
- `dashboard/`, `integrity/`, `shield/` are **pre-built SPA output committed from other repos —
  never edit these directly.** `dashboard/` and `integrity/` are Vite/React builds; `shield/` is
  a Next.js static export. To update one, rebuild in its source repo and re-commit the output
  here, not the other way around.
- `.well-known/integrity-verification.txt` — a DID/identity verification token tied to the
  Xibalba on-chain identity. Don't remove or regenerate it without understanding what it's
  verifying against.
- Root has many QA/screenshot scripts and their output artifacts (`audit.js`,
  `capture_verification.js`, `screenshot*.py/js`, `screenshots/`, `visual_audit*/`,
  `test-results/`, loose PNGs, `lighthouse_report.report.{html,json}`) — these are ad hoc
  Playwright-based visual QA, not a maintained test suite. Treat new findings from them as
  advisory, and expect some to be stale (see below).

## Commands

No npm scripts are defined (`package.json` only lists Playwright/Puppeteer as dev dependencies).

```bash
python3 -m http.server 8080          # local preview, or just open index.html directly

npm install
node audit.js                        # layout/regression screenshots per theme
node capture_verification.js         # desktop/mobile, dark/light, hover-state screenshots
```

Known issues with the QA scripts:
- `audit.js` targets a `#theme-toggle` selector — per `HANDOFF.md`, the theme toggle was already
  removed (dark mode is now permanent), so this script is likely broken; verify before trusting
  its output.
- `capture_verification.js` hardcodes personal absolute paths (e.g. `/home/xibalba/.gemini/...`,
  `/home/xibalba/Desktop/personal-site/...`) — not portable as written; check it still points
  somewhere valid before running.
- `e2e_math_validation.spec.ts` / `e2e_strict_math.spec.ts` are Playwright specs verifying KaTeX
  math rendering in the Technical Deep-Dive panel.

No CI/Actions workflow exists — there's no automated check before a push to `main` triggers a
Pages build. Treat pushes to `main` as immediately live.

## Known discrepancy

README and the page reference a custom domain `xibalbasolutions.com`, but no `CNAME` file exists
at repo root — if custom-domain routing isn't working, this is the first thing to check.

## Repo links this page depends on staying accurate

`github.com/XibalbaTechSol/{xibalba-shield, integrity-core, xibalba-cortex}` — `integrity-core`
was renamed from `integrity-latest` and `xibalba-cortex` from `xibalba-graph-memory`, both
2026-08-12. If those repos rename again, update the links here in the same change.
