# Deploy DealScope Pilot

This branch is a static site. Iteration 3 chooses one concrete handoff path: **Netlify Drop**. Do not write `loop/loop-57a02b72a8/deploy.json.url` until the generated URL loads publicly.

## Verify and build the static artifact

From the repository root on branch `loop/loop-57a02b72a8-iter-3`:

```bash
npm test
npm run build
```

The publishable artifact is:

```text
dist/dealscope-pilot/
```

It contains `index.html`, `styles.css`, `script.js`, `README.md`, `_headers`, and `DEPLOY-NETLIFY-DROP.txt`.

## Manual publish via Netlify Drop

1. Open <https://app.netlify.com/drop> in the owner browser.
2. Drag the `dist/dealscope-pilot/` folder onto the Netlify Drop target.
3. Wait for Netlify to generate the public URL.
4. Open the URL in a private/incognito window to verify it loads publicly.
5. Only after verification, write that real URL to `loop/loop-57a02b72a8/deploy.json.url` with status `live`.

## Why this path

- GitHub Pages workflow push was blocked by repository OAuth credentials lacking `workflow` scope.
- Deploy CLIs were unavailable in the build/deploy environment.
- Netlify Drop gives the owner a concrete static-host path without requiring repo workflow changes.

Until `deploy.json.url` is non-null and reachable, GTM must use reply/DM-led pilot asks only and must not spend signup/acquisition budget.
