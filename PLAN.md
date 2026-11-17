# StatLab101 – Implementation Plan

An interactive, bilingual (EN/DE) web app that explains basic statistics and A/B testing through
simulations and draggable plots. Each module also shows Python code that reflects the current parameters
and can be run in the browser. The app is hosted on GitHub Pages.

## Decisions

| Topic         | Decision                                                                                                                                                              |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework     | SvelteKit (Svelte 5, TypeScript) + `@sveltejs/adapter-static`, built with Vite                                                                                        |
| Plots         | D3 (scales, shapes, drag, transitions); Svelte renders the SVG markup                                                                                                 |
| Routing       | Prerendered pages: `/{lang}/{chapter}/{module}`, e.g. `/de/ab-testing/simulator`                                                                                      |
| Languages     | English and German, switchable on every page. Both are first-class. The text never names a target audience.                                                           |
| Module text   | Short intro (2–3 sentences of intuition) → interactive plot → "Try this" tasks → key formula (KaTeX)                                                                  |
| Python        | A collapsible panel in each module. The snippet updates live with the current UI parameters, and a "Run" button runs it with Pyodide (loaded lazily in a Web Worker). |
| Tests         | Vitest unit tests for the statistics core, checked against reference values from SciPy                                                                                |
| Deploy        | GitHub Actions → GitHub Pages (base path `/StatLab101`)                                                                                                               |
| First chapter | A/B testing, plus the minimal inference pieces it depends on                                                                                                          |

Assumptions I made where we didn't discuss them (change them if you like):

- English is the default language: `/` redirects to `/en/` (or to `/de/` if the browser language is German).
- Light and dark themes, following the OS setting with a manual toggle.
- Simulations use a seeded PRNG, so a "reset" reproduces the same run and the Python snippet can use the same seed.

## Suggested changes to the brainstorm

- **A/B testing chapter** (expanded):
  1. _What is an A/B test?_ – conversion simulator with a live two-proportion z-test, CI of the difference, and p-value over time
  2. _Sample size & power_ – calculator (baseline, MDE, α, power → n per group) plus a power curve
  3. _Peeking_ – A/A tests checked daily and stopped at the first p < 0.05, showing the inflated false positive rate
  4. _Continuous metrics_ – revenue per user with a Welch t-test, including skewed data
  5. _More than two variants_ – chi-square test on a contingency table
  6. _Optional later:_ multiple metrics / multiple testing, sample ratio mismatch check, Bayesian A/B
- **Merge "Uniform distribution"** into a general _Distribution explorer_ (compare uniform, normal, skewed, bimodal). This also covers the "Data distributions" item from chapter 1.
- **Move "Independence"** next to _Conditional probability_. Both can share the same two-way-table / card-drawing widget.
- **Covariance vs. correlation** builds directly on _Correlation_ (chapter 1). Implement them as two tabs of one module, or link them clearly.
- **Hypothesis testing / Type I & II / CIs** (chapter 4) are prerequisites for A/B testing. A light version of each comes with the A/B chapter. Chapter 4 later expands them and links to and from A/B.

## Architecture (target)

```
src/
  lib/
    stats/        pure TS: seeded RNG, distributions (pdf/cdf/quantile/sample), tests, CIs, power
    viz/          reusable Svelte+D3 chart parts: Axis, Histogram, DensityCurve (shaded regions),
                  DotPlot, DraggablePoints, IntervalStack, ScatterPlot, TimeSeries, Legend; theme tokens
    ui/           Slider, NumberInput, Toggle, PlayControls (play/pause/step/reset/speed), TryThis, Formula
    python/       PythonPanel.svelte, pyodide.worker.ts, highlighter
    i18n/         dictionaries (en.ts, de.ts) for UI strings + helper t(); lang comes from the route
    modules/
      <chapter>/<module>/
        meta.ts         id, chapter, order, title {en,de}, summary {en,de}
        Module.svelte   the interactive part; owns the parameter state
        content.en.md   intro, try-this tasks, formula (mdsvex or Svelte snippet)
        content.de.md
        python.ts       (params) => string  – Python template filled from the current state
      registry.ts       import.meta.glob over meta.ts → nav, chapter pages, prerender entries
  routes/
    [lang=lang]/+layout.svelte              shell: nav, language switch, theme toggle
    [lang=lang]/[chapter]/+page.svelte      chapter overview
    [lang=lang]/[chapter]/[module]/+page.*  loads module from registry; entries() for prerendering
scripts/
  gen_fixtures.py   SciPy → src/lib/stats/__fixtures__/*.json used by Vitest
```

Key ideas:

- **Module = folder.** You add a module by creating a folder, and the registry picks it up. You never edit the routes.
- **The stats core is UI-free and tested.** Modules never hand-roll formulas; they call `lib/stats`. Use `jstat` (or similar) only for special functions (incomplete beta/gamma), wrapped behind our own API.
- **Params flow one way:** module state → plot + Python template. The Python snippet uses the same seed and parameter names as the UI.
- **Pyodide is loaded only on the first "Run"**, in a worker, with numpy/scipy (and pandas/matplotlib when a snippet needs them). Plots come back as base64 PNG.

## Phases

Each phase ends with a deployable state.

### Phase 0 – Scaffolding ✅ (2026-11-13)

- [x] SvelteKit 3 (`sv create`: TS, Vitest, ESLint, Prettier, mdsvex), adapter-static, `paths.base` from `BASE_PATH`
- [x] i18n routing (`[lang=lang]` via `src/params.ts`), language switch that keeps the current page, root redirect by browser language
- [x] Layout shell: sidebar nav from the registry, mobile menu, theme tokens, light/dark with toggle
- [x] KaTeX `Formula` component; mdsvex for module content
- [x] Module registry + first real module end to end: _Law of Large Numbers_ (inference chapter)
- [x] `PythonPanel` (collapsible, highlighted, copy button) – _static only, no running yet_
- [x] GitHub Action: check → lint → test → build → deploy to Pages
- [x] Landing page with chapter cards; chapter overview pages

### Phase 1 – Stats core and viz primitives for A/B ✅ (2026-11-13)

- [x] `stats/`: seeded RNG; special functions (lgamma, incomplete beta/gamma); normal, t, chi², binomial, Poisson
      (pdf/pmf, cdf, sf, quantile); descriptive stats; two-proportion z-test, Welch/Student t-tests, one-sample t-test,
      chi-square test of independence; Wald/Wilson/t intervals; power and sample size for proportions and means
- [x] `scripts/gen_fixtures.py` (run with `.venv/bin/python`) + Vitest tests against the SciPy fixtures
      (~1e-9 relative or better), plus a simulation check that the computed sample size really gives 80 % power
- [x] `viz/`: Line, Area, RuleX/RuleY, Histogram (+ `binValues`), DensityCurve with shaded regions, IntervalStack,
      HoverLayer, Tooltip, Legend; dev-only gallery at `/dev/viz` (`npm run dev`)
- [x] `ui/`: NumberInput (accepts decimal comma), SegmentedControl
- Deferred: a generic PlayControls component. Build it when the second animated module needs it.

### Phase 2 – A/B testing chapter ✅ (2026-11-13)

Modules in this order (each one shippable by itself):

1. ✅ Conversion simulator + z-test (visitors arrive over time; live conversion rates, CI of the difference, p-value trace)
2. ✅ Null distribution & p-value (a light hypothesis-testing view that the simulator links to)
3. ✅ Sample size & power calculator + power curve
4. ✅ Peeking / early stopping (many A/A runs, false positive rate vs. how often you look)
5. ✅ Continuous metrics: Welch t-test on skewed revenue data
6. ✅ Chi-square for multiple variants

### Phase 3 – Runnable Python ✅ (2026-11-13)

- `pyodide.worker.ts`, lazy load, package loading per snippet, stdout + matplotlib capture, loading/progress state
- Run every existing module's snippet in CI (optional: a Python job that runs the templates with default params)

### Phase 4 – Sampling & inference (chapter 4) ✅ (2026-11-13)

Population vs. sample, sampling bias, Law of Large Numbers, confidence intervals (stack of 100 intervals),
full hypothesis testing, Type I/II errors & power. These reuse the Phase 1 primitives, and the A/B modules link back to them.

### Phase 5 – Probability distributions (chapter 3) ✅ (2026-11-13)

Distribution explorer, binomial, normal (68–95–99.7), Poisson (arrivals animation), CLT.

### Phase 6 – Descriptive statistics (chapter 1) ✅ (2026-11-13)

Mean/median/mode with draggable dot plot, spread, quantiles, outliers, correlation.
New primitive: DraggablePoints.

### Phase 7 – Probability (chapter 2) ✅ (2026-11-13)

Dice/coins/cards, conditional probability & independence, Bayes (medical test with an icon array), combinatorics.

### Phase 8 – Relationships & models (chapter 6) ✅ (2026-11-13)

Covariance vs. correlation, regression with draggable points and residuals, residual analysis, multicollinearity, Simpson's paradox.

### Phase 9 – Polish ✅ (2026-11-13; sitemap open)

- [x] Accessibility: axe-core audit of all pages (EN/DE, light/dark) at zero violations; keyboard drag; AA text colours
- [x] Mobile layout (checked at narrow width per module)
- [x] "Next / previous module" navigation and "related modules" cards (`related` in meta.ts, validated at build)
- [x] Glossary with cross-links (54 terms, search, A–Z index, links to modules; validated at build)
- [x] Performance pass: ~56 KB gz JS preloaded per page; KaTeX/highlight.js (~90 KB gz) load with module content; formulas are prerendered
- [x] SEO meta per language (title, description, Open Graph via `PageMeta`) – sitemap still open until the final URL is known

### Phase 10 – Chapter restructure ✅ (2026-11-15)

- [x] _Shapes of data_ (`distribution-explorer`) → Descriptive statistics: it describes data, not probability models
- [x] _Correlation_ → opens Relationships & models, next to _Covariance vs. correlation_; Ch1 is now about one variable
- [x] _Central Limit Theorem_ → Sampling & inference, right after the Law of Large Numbers (sampling distribution
      before confidence intervals and tests)
- [x] Probability: _Counting possibilities_ before conditional probability; Bayes closes the chapter
- [x] Chapter summaries updated

### Phase 11 – New visualisations ✅ (2026-11-16)

Top tier, in this order (fill real gaps; #1 replaces the "look at your data" gap in Ch1, #2 strengthens the thin Ch3):

1. [x] _Seeing a distribution_ (Ch1, 2026-11-15): histogram bin width, KDE bandwidth, strip / box / violin / ECDF of the same data;
       a two-peaked dataset the box plot hides
2. [x] _Q-Q plot: is it normal?_ (Ch3, 2026-11-15): points bend away from the diagonal with skew or heavy tails
3. [x] _Bootstrap_ (Ch4, 2026-11-16): resample with replacement, histogram of medians, percentile CI
4. [x] _Permutation test_ (Ch4, linked from A/B, 2026-11-16): shuffle group labels to build the null distribution
5. [x] _Multiple testing & p-hacking_ (Ch5, 2026-11-16): 20 metrics, one "wins"; p-value histogram under H0 vs H1; Bonferroni vs
       Benjamini–Hochberg

Second tier (done 2026-11-16):

- [x] _Random variables & expected value_ (Ch3 opener): draggable PMF, E[X] as balance point, variance
- [x] _Exponential distribution_ (Ch3): waiting times between Poisson arrivals
- [x] _Effect size & overlap_ (Ch4): two overlapping bells, Cohen's d, statistical vs practical significance
- [x] _Small numbers / funnel plot_ (Ch4): rate vs group size, why small segments look extreme
- [x] _Bayesian updating → Bayesian A/B_ (Ch5): Beta prior × data → posterior, P(B > A)
- [x] _Sample ratio mismatch_ (Ch5): chi-square check of the traffic split
- [x] _Regression to the mean_ (Ch6): test/retest scatter
- [x] _Logistic regression_ (Ch6): drag 0/1 points, fit the S-curve
- [x] _Overfitting_ (Ch6): polynomial degree vs train/test error

### Phase 12 – More experiments

A/B testing (Ch5) first, in this order (all done 2026-11-17):

1. [x] _Winner's curse_: many underpowered tests with a small true lift; the significant ones overestimate it
2. [x] _Sequential testing_: follow-up to Peeking; naive peeking vs fixed horizon vs O'Brien–Fleming / Pocock
       boundaries, false positive rate stays at α
3. [x] _CUPED / variance reduction_: pre-period covariate shrinks the CI; required n drops with ρ²
4. [x] _Multi-armed bandit vs A/B_: Thompson sampling shifts traffic; traffic share and cumulative regret
5. [x] _Novelty effect & day-of-week_: the lift fades over time; why tests run whole weeks
6. [x] _Ratio metrics & delta method_: clicks per session vs per user; naive t-test SE is wrong

Then (all done 2026-11-17):

- [x] _t vs normal_ (Ch3): df slider, heavier tails, critical values 2.26 → 1.96; simulated (x̄−μ)/(s/√n)
- [x] _Maximum likelihood_ (Ch4): drag p or μ, likelihood / log-likelihood curve with each point's contribution
- [x] _z-scores & standardisation_ (Ch1): same score on two exams with different spread
- [x] _Transformations_ (Ch1): log of skewed data; shape, mean and median change
- [x] _Misleading charts_ (Ch1): truncated axis, 3D pie, dual axis – honest vs misleading toggle
- [x] _Tree diagrams & law of total probability_ (Ch2): draggable branch probabilities, leaves as areas; bridge to Bayes
- [x] _Random walk / gambler's ruin_ (Ch2): bankroll vs house edge, probability of ruin
- [x] _Geometric distribution_ (Ch3): tries until the first success; discrete twin of the exponential
- [x] _Beta distribution_ (Ch3): drag α and β; background for Bayesian A/B
- [x] _Log-normal_ (Ch3): products of random factors, multiplicative CLT
- [x] _Paired vs unpaired_ (Ch4): before/after data with connecting lines; same data, different verdict
- [x] _Standard deviation vs standard error_ (Ch4): SD stays flat, SE shrinks with n
- [x] _Confidence vs prediction interval_ (Ch4): why the prediction interval never shrinks to zero
- [x] _Rank tests (Mann–Whitney)_ (Ch4): one dragged outlier flips the t-test, not the rank test

Relationships & models (Ch6) – **unlikely to be implemented anytime soon**:

- [ ] _Correlation ≠ causation / confounding_: small DAG, confounder strength slider, control for it
- [ ] _Leverage & influential points_: drag one point far along x, Cook's distance
- [ ] _Interaction effects_: non-parallel slopes for two groups
- [ ] _Cross-validation_: k-fold split animation, choosing the polynomial degree
- [ ] _Regularisation (ridge/lasso)_: λ slider, coefficient paths, lasso zeros
- [ ] _k-means clustering_: drag centroids, step through assign/update

## Additional examples (backlog)

Every module ships with one example first. More examples are added later as a switch inside the same module.

| Module                  | Further example ideas                                                                                      | Status  |
| ----------------------- | ---------------------------------------------------------------------------------------------------------- | ------- |
| Law of Large Numbers    | one die (share of sixes, running mean of the pips), roulette (red)                                         | ✅ all  |
| Probability with dice   | drawing a card (events: heart, face card, ace of spades …), coin flips                                     | ✅ all  |
| Conditional probability | drawing two cards with vs without replacement (independence vs dependence)                                 | batch 1 |
| Simpson's paradox       | scatter version: positive trend within each group, negative overall (regression lines per group vs pooled) | batch 1 |
| Confidence intervals    | proportions (conversion rate): Wald vs Wilson coverage for small n / extreme p                             | batch 1 |
| Correlation             | Anscombe's quartet (same r, very different data)                                                           | batch 1 |
| Mean, median, mode      | shoe sizes (mode for discrete/categorical data), house prices                                              | batch 3 |
| Bayes                   | spam filter (word in e-mail → spam?)                                                                       | batch 3 |
| Poisson                 | website requests per second, goals per football match                                                      | batch 3 |
| Normal distribution     | IQ-style scores (μ = 100, σ = 15), measurement error                                                       | batch 3 |
| Binomial                | multiple-choice guessing (number of correct answers)                                                       | batch 4 |
| A/B test simulator      | click-through rate of e-mail subject lines                                                                 | batch 4 |
| Sample size             | continuous metric (revenue per user) via sampleSizeTwoMeans                                                | batch 2 |
| Linear regression       | house size vs price, with a log transform option                                                           | batch 3 |
| Central Limit Theorem   | real-world population (e.g. waiting times), sums instead of means                                          | batch 3 |
| Binomial                | Galton board (path of falling balls → binomial → normal approximation)                                     | batch 2 |
| Conditional probability | Monty Hall (switch or stay, simulated many times)                                                          | batch 2 |
| Counting possibilities  | birthday problem (shared birthday in a group of n)                                                         | batch 2 |
| Sampling bias           | survivorship bias (only the planes that came back)                                                         | batch 2 |

## Working with subagents

| Task                                                                                | Model                          |
| ----------------------------------------------------------------------------------- | ------------------------------ |
| Architecture, stats core API design, reviewing statistical correctness              | Opus (main session)            |
| Implementing a new module once a sibling module exists as a pattern                 | Sonnet                         |
| Writing EN/DE content and translations                                              | Sonnet (needs domain accuracy) |
| Generating SciPy fixtures, boilerplate meta files, link/i18n-key consistency checks | Haiku                          |
