# Deploying to yuliko.net/katakana-reader

This app is configured to be served from the **sub-path** `/katakana-reader/` on
yuliko.net (a Vercel-hosted site).

## Deployment is automatic

**Just push to `main`.** The GitHub Action at `.github/workflows/deploy.yml` builds the
app and pushes the output into the yuliko-net repo (`public/katakana-reader/`) via an SSH
deploy key, which triggers a Vercel redeploy. No manual build/copy needed.

- Watch a deploy: `gh run watch --repo juliarainbowx/katakana-reader`
- Credentials: a write-enabled SSH deploy key (`katakana-reader-ci`) on the yuliko-net
  repo, with its private half stored as the `YULIKO_NET_DEPLOY_KEY` Actions secret on this
  repo. The CI commits to yuliko-net as `github-actions[bot]`.

The manual flow below is only a fallback (e.g. if CI is unavailable).

## Why the sub-path config exists

Vite builds for the root path by default, which references assets from `/`
(`/assets/...`, `/favicon.ico`, …). Served from a sub-path that 404s. Three things make the
build sub-path-aware:

- `vite.config.ts` sets `base: '/katakana-reader/'` — prefixes all built JS/CSS/asset URLs.
- `index.html` references public assets via the `%BASE_URL%` placeholder (Vite substitutes
  the base at build time).
- `public/manifest.webmanifest` hardcodes `/katakana-reader/` in `start_url`, `scope`, and
  the icon `src` — files in `public/` are copied verbatim and are NOT rewritten by Vite.

The app navigates via React state (no router / URL routes), so there are **no deep links**
and **no SPA-fallback rewrites** to configure. `localStorage` keys (`katakana-reader-v1`,
`katakana-reader-settings-v1`) are origin-scoped and namespaced — they coexist with the
main site safely.

## Build + deploy steps

1. **Build:**

   ```
   npm run build
   ```

   The `postbuild` step renders the menu and reading guide into `dist/index.html`.
   Only `dist/` is deployed. The temporary server bundle stays in `.prerender/`.

2. **Copy** the *contents* of `dist/` into the main yuliko.net Vercel project, inside a
   `katakana-reader/` folder in whatever directory that project serves as static assets:
   - Next.js → `public/katakana-reader/`
   - Astro / plain Vite / static → `public/katakana-reader/` (or the site's static root)

   Target layout:

   ```
   <main-site>/public/katakana-reader/index.html
   <main-site>/public/katakana-reader/assets/…
   <main-site>/public/katakana-reader/favicon.ico
   <main-site>/public/katakana-reader/apple-touch-icon.png
   <main-site>/public/katakana-reader/icon-192.png
   <main-site>/public/katakana-reader/icon-512.png
   <main-site>/public/katakana-reader/icon-1024.png
   <main-site>/public/katakana-reader/share.png
   <main-site>/public/katakana-reader/manifest.webmanifest
   ```

3. **Redeploy the main site** (git push to its connected repo, or `vercel deploy --prod`).

## Local verification

```
npm run build
npm run preview   # serves at http://localhost:5173/katakana-reader/
```

Open the printed URL and confirm:
- page source contains the menu and reading guide before JavaScript runs,
- page renders with no 404s for JS/CSS (Network tab),
- `manifest.webmanifest`, `favicon.ico`, `apple-touch-icon.png`, and the manifest icons return 200,
- DevTools → Application → Manifest shows `scope`/`start_url` = `/katakana-reader/` with no
  errors.

`npm run dev` also now serves under `/katakana-reader/` — that's expected.

## Alternative: proxy instead of copying files

Keep this repo as its own Vercel project and add a rewrite in the main site's
`vercel.json`:

```json
{ "source": "/katakana-reader/:path*", "destination": "https://<app>.vercel.app/katakana-reader/:path*" }
```

The base-path config above is still required either way. The copy approach is simpler and
is the recommended path.
