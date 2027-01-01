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
- Remix 優勢實際用上的部分（2027-01-01 親查親做，非理論清單）：
  nested routes（`routes.games.*`、`routes.leaderboard.*` 各有 prefix
  與 controller，`/games/category/:cat`、`/leaderboard/:board` 是真
  頁面、未知參數真 404）；loader/action 同置（games branch 自己
  load/validate/cache/render，sentence branch 自己驗證+303）；
  漸進增強（表單/分類/分享都是真 form/真連結，無 JS 可用，JS 只
  攔截成 frame 導航與原生分享）；串流（首頁 shell 不等 catalog，
  精選與全部遊戲是帶 fallback 的 Frame，測試證明第一塊 HTML 在
  catalog resolve 前就送出）；快取（cache-control 分級 +
  stale-while-revalidate/stale-if-error、ETag/304、frame 與整頁
  同 URL 用 `Vary: x-remix-frame, x-remix-target` 分開、catalog
  上游 fetch 去重+失敗退 stale）；型別安全（typed `href()`、
  Category/Sort/BoardId union + guard、middleware tuple 型別讓
  controller context 不用 cast，`tsc --strict` 過）。
  還沒用滿：排行榜即時分數、遊戲本體、生成 API 都還在主站；
  B 站流量仍待 AB 量測，不宣稱比 A 站好。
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
