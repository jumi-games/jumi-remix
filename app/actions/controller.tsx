import { css } from 'remix/component'
import { redirect } from 'remix/response/redirect'
import { getCspNonce } from 'remix/middleware/csp'
import { createController } from 'remix/router'

import { readCatalogQuery, renderCatalog } from '#app/actions/games/controller.tsx'
import { MAIN, playUrl } from '#app/data.ts'
import { CACHE, deps, renderPage, type PageContext } from '#app/page-shell.tsx'
import { routes } from '#app/routes.ts'
import { HomePage, SimplePage, type Lang } from '#app/ui/pages.tsx'

// Root controller: only the direct leaves of the root route map.
// /games/* and /leaderboard/* own their loaders in their branches;
// /sentence owns its form action. renderHome is shared with the
// sentence action, which re-renders this page on validation failure.
//
// The home shell does not await the catalog: featured and catalog are
// streamed Frames with fallbacks, so first byte carries the sentence
// form even while the main site's catalog.json is still loading.
export function renderHome(
  context: PageContext,
  nonce: string | undefined,
  lang: Lang,
  options: { sentenceValue?: string; sentenceError?: string; status?: number } = {},
): Response {
  return renderPage(
    context,
    {
      lang,
      title: lang === 'en' ? 'One sentence becomes a game | Jumi' : '一句話做遊戲｜焗米',
    },
    <HomePage
      lang={lang}
      query={readCatalogQuery(context.url)}
      sentenceValue={options.sentenceValue}
      sentenceError={options.sentenceError}
    />,
    { status: options.status, cacheControl: options.status ? CACHE.noStore : CACHE.page , nonce },
  )
}

const list = css({ listStyle: 'none', padding: 0, display: 'grid', gap: '12px', maxWidth: '640px' })
const row = css({
  display: 'flex',
  justifyContent: 'space-between',
  gap: '16px',
  alignItems: 'center',
  background: 'var(--jumi-surface)',
  border: '2px solid var(--jumi-ink)',
  borderRadius: 'var(--jumi-radius)',
  boxShadow: '3px 3px 0 var(--jumi-ink)',
  padding: '14px 18px',
  fontWeight: 800,
})
const plainLink = css({ textDecoration: 'none', '&:hover': { color: 'var(--jumi-accent)' } })

export default createController(routes, {
  actions: {
    home: (context) => renderHome(context, getCspNonce(context), 'zh'),
    en: (context) => renderHome(context, getCspNonce(context), 'en'),

    // Legacy frame URL kept alive for old links; same loader as
    // routes.games.index, owned by the games branch.
    catalog(context) {
      let lang: Lang = context.url.searchParams.get('lang') === 'en' ? 'en' : 'zh'
      return renderCatalog(context, getCspNonce(context), readCatalogQuery(context.url), lang)
    },

    async random(context) {
      let all = await deps(context).loadCards(context.request.signal)
      let card = all[Math.floor(Math.random() * all.length)]
      return redirect(playUrl(card), {
        status: 302,
        headers: { 'cache-control': CACHE.noStore },
      })
    },

    more(context) {
      let rows: Array<[string, string, string]> = [
        ['一句話做遊戲', '打一句話，貓就生出一關', 'a2ui/'],
        ['焗米貓城', '進城當市長', 'city/'],
        ['全網搶同一隻貓', '所有人推同一隻焗米', 'one-cat/'],
        ['焗米死了（活動）', '獻罐頭復活她', 'died/'],
        ['排行榜', '誰最厲害', 'leaderboard/'],
        ['聊天室', '跟焗米聊天', 'chat/'],
        ['給開發者', '把焗米裝進你的 AI', 'developers/'],
        ['全部入口', '主站完整目錄', 'more/'],
      ]
      return renderPage(
        context,
        { lang: 'zh', title: '更多｜焗米' },
        <SimplePage lang="zh" title="更多">
          <ul mix={list}>
            {rows.map(([name, desc, path]) => (
              <li key={path} mix={row}>
                <a href={`${MAIN}/${path}?utm_source=remix-ab&utm_medium=site-b`} mix={plainLink}>
                  {name}
                </a>
                <span mix={css({ color: 'var(--jumi-muted)', fontWeight: 700 })}>{desc}</span>
              </li>
            ))}
          </ul>
        </SimplePage>,
        { cacheControl: CACHE.staticPage, nonce: getCspNonce(context) },
      )
    },

    health() {
      return Response.json(
        { ok: true, variant: 'B-remix', framework: 'remix@3' },
        { headers: { 'cache-control': CACHE.noStore } },
      )
    },

    ab() {
      return Response.json(
        {
          variant: 'B',
          stack: 'Remix 3 + Pitlane Vite plugin on Cloudflare Workers',
          a_site: MAIN,
          measurement:
            'Outbound game links carry utm_source=remix-ab; compare started/complete/share against main-site referrers in /api/stats.',
        },
        { headers: { 'cache-control': CACHE.noStore } },
      )
    },

    fallback(context) {
      // Deep links cloned from A keep working: hand them to the main site.
      let path = context.url.pathname + context.url.search
      let sep = path.includes('?') ? '&' : '?'
      return redirect(`${MAIN}${path}${sep}utm_source=remix-ab&utm_medium=deeplink`, {
        status: 302,
        headers: { 'cache-control': CACHE.noStore },
      })
    },
  },
})
