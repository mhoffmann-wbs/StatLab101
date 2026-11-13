# StatLab101

Interactive simulations for learning statistics and A/B testing, in English and German.
Each module combines a short explanation, a simulation you can play with, a few guided tasks, the
key formula, and Python code that reflects the current settings.

## Development

Requires Node ≥ 22.17.

```sh
npm install
npm run dev        # http://localhost:5173
npm run check      # type check
npm run lint       # prettier + eslint (npm run format to fix formatting)
npm test           # unit tests (vitest)
npm run build      # static site in build/
```

To preview the build exactly as GitHub Pages serves it:

```sh
BASE_PATH=/StatLab101 npm run build && BASE_PATH=/StatLab101 npx vite preview
```

## Deployment

Every push to `main` runs checks, lint and tests, then builds and deploys to GitHub Pages
(`.github/workflows/deploy.yml`). In the repository settings, set **Pages → Source** to **GitHub Actions**.

See [PLAN.md](PLAN.md) for the roadmap.
