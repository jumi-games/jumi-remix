# Jumi Remix Agent Guide

Remix 3 B-site clone of the main Jumi site, deployed to Cloudflare
Workers. Before changing Remix code read `node_modules/remix/INDEX.md`
and `.agents/skills/remix/SKILL.md`; before changing Pitlane code read
`node_modules/pitlane/INDEX.md`. Prefer installed docs over memory —
Remix 3 is not Remix 2 / React Router.

## Commands

```sh
npm i
npm run dev       # vite dev (workerd via @cloudflare/vite-plugin)
npm run build     # vite build -> .cloudflare/output
npm run preview   # vite preview (Miniflare)
npm test          # remix test (unit; router checks run on preview)
npm run typecheck
```

## Shape (do not delete the skeleton)

- `vite.config.ts` — `remix({ serverHandler: false })` from
  `pitlane/vite-plugin-remix` + `cloudflare()` from
  `@cloudflare/vite-plugin` (Cloudflare's Remix 3 guide composition).
- `cloudflare.config.ts` — worker name/entrypoint for the `cf` CLI.
- `app/router.ts` — `createAppRouter(options)` factory: security
  headers → `cop()` → `csp()` (nonce) → deps → `render({ assets,
  onError })`. Tests wire stub deps; `app/entry.server.tsx` is the
  only production wiring and the 500/abort boundary. Static files
  are served by Cloudflare's asset layer, not middleware.
- `app/context.ts` — injected deps (document assets, catalog loader)
  via `depsKey`; controllers never import the asset manifest.
- `app/entry.browser.ts` — `run({ loadModule })` hydrates islands.
- `app/assets.ts` — Pitlane asset resolver; server-side only.
- `app/routes.ts` — URL contract; nested `route(prefix, …)` branches
  for games/leaderboard, `form()` for the sentence POST. Build URLs
  with typed `href()` only.
- `app/actions/controller.tsx` — root controller, root leaves only;
  home shell never awaits the catalog (featured/catalog are streamed
  Frames). Route branches own directories and loaders:
  `app/actions/games/` (index/featured/category, catalog loader,
  ETag/Vary), `app/actions/leaderboard/` (index/board),
  `app/actions/sentence/` (+ schema; only that action carries
  `formData()` middleware). `app/page-shell.tsx` is the shared
  render/cache/ETag helper; its PageContext is structural because
  action middleware adds entries the exact AppContext tuple rejects.
- `app/ui/` — Document (ImportMap first, preloads, entry script),
  pages, and `clientEntry()` islands. Islands must be top-level
  `export let Name = clientEntry(import.meta.url, function Name(...))`
  with JSON-serializable props.
- Frame links: `href` is the public destination, `data-rmx-src` is the
  frame request, `data-rmx-target` names the frame.
- Design tokens live in `app/styles/app.css`; component styles use
  `css()` mixins. Control geometry: 48px height, 14px radius, 2px border.
- Cards come from the main site's `catalog.json` at request time;
  outbound links carry `utm_source=remix-ab` for AB measurement.
