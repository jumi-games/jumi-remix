# 焗米 Remix 站（B 站）

主站 [jumi-games.pages.dev](https://jumi-games.pages.dev)（A 站，靜態 HTML）的
Remix 3 重建版（B 站），兩站同時活著做 AB testing。

- 框架：Remix 3（`remix@^3.5.0`，非 Remix 2 / React Router），SSR-only，
  無 client bundle；同一支 router 跑 Node 與 Cloudflare Workers。
- Clone 不是 fork：遊戲卡片即時讀主站 `catalog.json`（5 分鐘快取，
  失敗退回 repo 內 snapshot），封面與遊戲本體都在主站，點下去帶
  `utm_source=remix-ab`，用主站 `/api/stats` 量 B 站帶來的
  started / complete / share，跟 A 站比。
- 路由：`/` 中文首頁、`/en` 英文、`/leaderboard`、`/more`、
  `/health`、`/ab`；其他深連結 302 回主站同路徑（帶 utm）。
- 搜尋與分類是 server-side query（`?q=&cat=`），不用 JS 也能用。

## 跑起來

```sh
npm install
npm run dev     # http://localhost:44100
npm test
npm run typecheck
```

## 部署

Cloudflare Workers（`wrangler.toml`，worker 名 `jumi-remix`）。
正式部署走 private ops repo 的 workflow（token 不進這個 repo）。

## AB 判讀

B 站不自己埋點：所有外連帶 `utm_source=remix-ab&utm_medium=site-b`，
一句話表單帶 prompt 進主站生成。看主站 stats 的 bySource
`remix-ab` 的 ips / started / complete / share，對照 A 站同期間數字；
身分未驗的匿名數字不升級成真人。
