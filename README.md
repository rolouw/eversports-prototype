# Padel tournament setup prototype

Clickable prototype of a Tournaments page and a padel tournament setup flow for a sports venue manager tool.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static build in dist/
```

Put the real venue's details in `src/data/venue.ts`.

## Live site

Every push to `main` builds the app and publishes it to GitHub Pages (`.github/workflows/deploy.yml`).
One-time setup: in the repository, go to Settings → Pages and set Source to **GitHub Actions**.
