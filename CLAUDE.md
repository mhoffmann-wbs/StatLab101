# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

StatLab101 is an interactive, bilingual (EN/DE) web app. It teaches basic statistics and A/B testing through
simulations and draggable plots, and it is deployed as a static site to GitHub Pages. Interactivity comes first.
Each module also has a Python snippet that mirrors the current UI parameters and can be run in the browser.

- `PLAN.md` – agreed decisions, target architecture and phased roadmap. **Check it for the current phase before starting work, and tick off modules/phases when done.**

Content rules: the text addresses the reader as "you"/"du" and never names a target audience (no "students",
"bootcamp" etc.). Every module ships with both `en` and `de` content. Module text structure: short intuition →
interactive simulation (with Python panel) → `<TryThis>` tasks → key formula(s) → short takeaway.

A simulation may get several examples of the same idea (e.g. Law of Large Numbers with a coin, then one or more dice).
Always ship a module with **one** example first. Note further example ideas in the "Additional examples" backlog in
PLAN.md and add them later as a switch inside the same module.
Pattern for a switch: a `SegmentedControl` labelled "Example"/"Beispiel" at the top of the simulation panel; the
original example stays the default (first option); each example has its own scenario text, defaults and Python
snippet variant; content.*.md gets a short paragraph and one or two Try-this tasks for the new example.

## Commands

```bash
npm run dev                     # dev server
npm run check                   # svelte-check (types)
npm run lint                    # prettier --check + eslint; `npm run format` fixes formatting
npm test                        # vitest, all tests once
npx vitest run src/lib/stats/rng.test.ts -t "reproducible"   # single file / single test
BASE_PATH=/StatLab101 npm run build && BASE_PATH=/StatLab101 npx vite preview   # build as served on GitHub Pages
.venv/bin/python scripts/gen_fixtures.py   # regenerate SciPy reference values (setup: python3 -m venv .venv && .venv/bin/pip install scipy numpy)
```

CI (`.github/workflows/deploy.yml`) runs check, lint, test and build. On `main` it then deploys `build/` to Pages.

## SvelteKit 3 specifics (differ from older docs and training data)

- Kit config lives in `vite.config.ts` inside `sveltekit({...})`. There is no `svelte.config.js`.
- The lib alias is `#lib` (Node subpath import, set in package.json), **not** `$lib`. Imports of `.ts` files need the
  extension: `import { t } from '#lib/i18n/index.ts'`. `.svelte` imports already have one.
- Param matchers are defined in one file, `src/params.ts`, via `defineParams` from `@sveltejs/kit/params`. There is no
  `src/params/` directory.
- `base` is gone from `$app/paths`. Use `resolve()`. In practice, always use the helpers in `src/lib/paths.ts`
  (`homeHref`, `chapterHref`, `moduleHref`, `switchLangHref`). They add the base path and the trailing slash
  (`trailingSlash = 'always'`). The eslint rule `svelte/no-navigation-without-resolve` is off for that reason.
- The `Handle` type comes from `@sveltejs/kit/hooks`.
- Every page is prerendered. Code that touches browser APIs (`requestAnimationFrame`, `localStorage`, `navigator`) must
  run in `$effect`/`onMount` or event handlers, never at component top level or in `onDestroy`.

## Architecture

- **Module = folder** `src/lib/modules/<chapter>/<slug>/` containing:
  - `meta.ts` – `order`, `title`, `summary` (both languages), typed with `satisfies ModuleMetaInput`.
  - `content.en.md` / `content.de.md` – mdsvex pages. Each imports its own `Simulation.svelte` and places it in the text.
    Write TeX as a JS string, `<Formula tex={String.raw`\hat{p}`} />`, because bare braces in markdown/attributes are
    Svelte expressions. A bare `<` or `>` in markdown prose (e.g. `p < α`) also breaks the mdsvex
    compile; write `&lt;` / `&gt;`.
  - `Simulation.svelte` – owns all parameter state. Module-specific UI strings live in a local `{ en: {...}, de: {...} }`
    object. Only shared strings go in `src/lib/i18n/{en,de}.ts` (`de.ts` must have the same keys; `satisfies` enforces it).
  - `python.ts` – `(params) => string` template. The simulation renders `<PythonPanel code={python(...)} />`.
  - `Art.svelte` – decorative 240×120 SVG for the module's tile on the chapter page, built from the shared classes in
    `src/lib/ui/art.css` (+ helpers in `art.ts`): finished picture at rest, short animation on hover. Chapter tiles on the
    start page use `ChapterArt.svelte`.
  - The `inference/law-of-large-numbers` module is the reference implementation to copy from.
- **`src/lib/modules/registry.ts`** discovers modules via `import.meta.glob`. Nav, chapter pages, prev/next links and
  prerender `entries()` all derive from it, so adding a module never touches routes. Chapters are fixed in `chapters.ts`.
- **Routes**: `src/routes/[lang=lang]/` → home, `[chapter]/`, `[chapter]/[module]/` (loads the content component).
  The root `/` redirects client-side by browser language. `hooks.server.ts` sets `<html lang>` (the `%lang%` placeholder in `app.html`).
- **`src/lib/stats/`** – pure, UI-free TypeScript with Vitest tests. All statistics goes through here, so modules don't
  inline formulas. Simulations use `createRng(seed)` (seeded, reproducible), not `Math.random`. Everything is tested
  against SciPy fixtures (`__fixtures__/scipy.json`, from `scripts/gen_fixtures.py`, loaded via `testing.ts`). When you
  add a function, add fixture cases too. Two-group tests always define the effect as **B − A**, and the `Alternative`
  `'greater'` means B > A. Distributions expose `sf` (1 − cdf) so tiny p-values keep their precision.
- **`src/lib/viz/`** – `Chart` (responsive SVG frame that passes `innerWidth/innerHeight` to a snippet) plus layer
  components rendered inside it that take d3 scales as props: axes, Line, Area, RuleX/RuleY, Histogram, DensityCurve
  (with shaded tail regions), IntervalStack, BoxPlot (+ `boxStats` in stats), HoverLayer + Tooltip, and the
  interactive DraggableDots (1D, stacked, add/remove) and DraggablePoints (2D scatter) – pointer, touch and keyboard; Legend is HTML
  (items can be `kind: 'line' | 'swatch' | 'dot'`). Svelte renders the SVG; d3 supplies only
  scales/shapes/math. All primitives are shown in the dev-only gallery `/dev/viz` (404 in production builds).
- **`src/lib/ui/`** – `Slider`, `NumberInput` (locale-aware), `SegmentedControl`, `Button`, `TryThis`, `Formula` (KaTeX),
  `ThemeToggle`.
- **`src/lib/python/`** – `PythonPanel` (highlighted code, copy, Run) and a single shared Pyodide Web Worker
  (`pyodide.worker.ts`, created lazily by `runner.ts` on the first Run click; Pyodide is loaded from the jsDelivr CDN,
  version pinned in the worker). Packages are loaded from the snippet's imports; matplotlib figures come back as PNGs.
  Snippets must run both in Pyodide and in a normal Python install (numpy, scipy, pandas, matplotlib, statsmodels).
- **Theme**: CSS custom properties in `src/app.css` for light and dark (OS preference + `data-theme` toggle). Chart
  colours are `--series-1…8` in fixed order (validated colour-blind-safe palette): series-1 = blue = group A / main
  series, series-2 = orange = group B. Use tokens, never raw hex, in components.

## Verifying UI changes

Run `npm run dev` (or build + `vite preview`), then use the headless-Chrome helpers:

- `node scripts/screenshot.mjs <url> <out.png> "<js>" [waitMs]` – runs JS in the page (inside an async function; it
  may `await` and must `return` a value, e.g. click buttons or dispatch synthetic PointerEvents to test dragging), then
  saves a screenshot and prints the return value and console messages. Env: `W`/`H` window size, `HOVER=x,y` (move
  the mouse there before the screenshot, for hover states), `CDP_PORT` when running several at once. Use unique output file names.
- `node scripts/a11y-audit.mjs http://localhost:4173 dark $(find build/en build/de -name index.html | sed -e 's#build##' -e 's#index.html##')`
  – axe-core audit of all pages; run for `light` and `dark`. Keep it at zero violations. Text colours must use text
  tokens (`--ink`, `--ink-2`, `--series-1-ink`, `--series-2-ink`, `--code-*`), never raw series colours.

Check both languages, both themes and a narrow width (`W=500`).

## Subagents

Prefer cheaper models for delegated work: Sonnet for implementing a module that follows an existing sibling and for
EN/DE content; Haiku for fixtures, boilerplate and consistency checks (i18n keys, links). Keep stats-core API design
and statistical-correctness review in the main session.

## Git

Commit after each finished step (a phase item or a module), once `check`, `lint` and `test` pass.
