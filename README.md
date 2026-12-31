# 焗米 Remix 站（B 站）

主站 [jumi-games.pages.dev](https://jumi-games.pages.dev)（A 站，靜態 HTML）的
Remix 3 重建版（B 站），兩站同時活著做 AB testing，逐功能慢慢搬。

- 框架：Remix 3（`remix@^3.5.0`，非 Remix 2 / React Router），照
  remix.run 文件與 Cloudflare Workers 官方 guide：Pitlane Vite plugin
  （`pitlane/vite-plugin-remix`）+ `@cloudflare/vite-plugin`，
  `app/entry.server.tsx` 建 router 並 default-export，
  `app/entry.browser.ts` 用 `run()` hydrate `clientEntry()` islands，
  `app/assets.ts` 是 asset resolver，Document 帶 ImportMap/preloads。
- Clone 不是 fork：遊戲卡片即時讀主站 `catalog.json`（5 分鐘快取，
  失敗退回 repo 內 snapshot），封面與遊戲本體都在主站，點下去帶
  `utm_source=remix-ab`，用主站 `/api/stats` 量 B 站帶來的
  started / complete / share，跟 A 站比。
- 已搬功能：中英首頁、精選、全部遊戲（搜尋/分類/排序走 catalog
  Frame，`data-rmx-target`+`data-rmx-src`，無 JS 退回整頁）、
  一句話表單（`form()` route + data-schema 驗證 + 303）、範例 chips、
  隨機一款、分享、consent、排行榜/更多入口、深連結 302 回主站。
- 設計 token 在 `app/styles/app.css`（主站 DESIGN-SYSTEM 同步值：
  控件 48px/14px/2px），元件樣式用 `css()` mixin。
- 還沒搬：排行榜即時榜單、遊戲本體（一句話七種玩法先）、聊天室、
  貓城、生成 API。搬遷順序見主站 repo 的 feature matrix。

## 跑起來

```sh
npm install
npm run dev       # vite dev（workerd）
npm run build     # vite build -> .cloudflare/output
npm run preview   # vite preview（Miniflare）
npm test
npm run typecheck
```

## 部署

Cloudflare Workers（`cloudflare.config.ts`，worker 名 `jumi-remix`）。
正式部署走 private ops repo 的 workflow：`npm ci`、typecheck、test、
`vite build`、`cf deploy --prebuilt --mode production`（token 不進這個 repo）。
