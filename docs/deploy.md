# Deploy DealScope

This branch is a static site: `index.html`, `styles.css`, and `script.js` at the repository root.

## Local smoke test

```bash
npm test
npm start
# open http://localhost:8000
```

## Live hosting options

No provider project is committed to the repository. To publish a live URL, connect this repository and branch to a static host and publish the repository root.

Recommended options:

1. **GitHub Pages** — enable Pages in the repository settings, choose GitHub Actions as the source, and use the included `.github/workflows/pages.yml` workflow. Merge this branch into the publishing branch configured in that workflow.
2. **Netlify/Vercel** — create a new static site from this repository, set the publish directory to `.`, and leave build command blank or `npm test`.
3. **Firebase Hosting** — initialize a Firebase project outside this repo or add a `.firebaserc`, set public directory to `.`, then run the Firebase deploy command for the selected project.

Until `loop/loop-57a02b72a8/deploy.json.url` is non-null, product copy should stay internal/pilot only and GTM should not spend signup acquisition budget.
