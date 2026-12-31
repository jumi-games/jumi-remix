import { css, type RemixNode } from 'remix/component'
import { getCspNonce } from 'remix/middleware/csp'
import { redirect } from 'remix/response/redirect'
import { createController } from 'remix/router'

import { depsKey, type AppDeps } from '#app/context.ts'
import { MAIN, filterCards, playUrl, type Sort } from '#app/data.ts'
import { routes } from '#app/routes.ts'
import { Document } from '#app/ui/document.tsx'
import {
  CatalogRegion,
  HomePage,
  SimplePage,
  type CatalogQuery,
  type Lang,
} from '#app/ui/pages.tsx'

const SORTS: Sort[] = ['rec', 'new', 'hot', 'rand']

function readQuery(url: URL): CatalogQuery {
  let sort = url.searchParams.get('sort') ?? 'rec'
  return {
    q: (url.searchParams.get('q') ?? '').trim().slice(0, 80),
    cat: url.searchParams.get('cat') ?? 'all',
    sort: SORTS.includes(sort as Sort) ? sort : 'rec',
  }
}

// Cache policy by response type (guide 15). No Set-Cookie rides on
// these responses, so public caching cannot leak a per-visitor value
// into a shared cache.
const CACHE = {
  page: 'public, max-age=60',
  staticPage: 'public, max-age=300',
  noStore: 'no-store',
} as const

// Structural slice of the request context these helpers need, so the
// sentence action (whose context also carries formData) can call them
// without pretending every action has every middleware value.
export interface PageContext {
  url: URL
  request: Request
  render: (node: RemixNode, init?: ResponseInit) => Response
  get: (key: typeof depsKey) => AppDeps | undefined
}

function deps(context: PageContext): AppDeps {
  let value = context.get(depsKey)
  if (!value) throw new Error('App dependencies were not installed by the router')
  return value
}

export function renderPage(
  context: PageContext,
  props: { lang: Lang; title: string },
  children: RemixNode,
  init: { status?: number; cacheControl: string },
): Response {
  return context.render(
    <Document
      lang={props.lang === 'en' ? 'en' : 'zh-Hant'}
      title={props.title}
      assets={deps(context).documentAssets}
      nonce={getCspNonce(context as never)}
    >
      {children}
    </Document>,
    { status: init.status, headers: { 'cache-control': init.cacheControl } },
  )
}

export async function renderHome(
  context: PageContext,
  lang: Lang,
  options: { sentenceValue?: string; sentenceError?: string; status?: number } = {},
): Promise<Response> {
  let query = readQuery(context.url)
  let all = await deps(context).loadCards(context.request.signal)
  let featured = [...all.filter((c) => c.pin), ...all].slice(0, 4)
  return renderPage(
    context,
    {
      lang,
      title: lang === 'en' ? 'One sentence becomes a game | Jumi' : '一句話做遊戲｜焗米',
    },
    <HomePage
      lang={lang}
      featured={featured}
      query={query}
      sentenceValue={options.sentenceValue}
      sentenceError={options.sentenceError}
    />,
    { status: options.status, cacheControl: options.status ? CACHE.noStore : CACHE.page },
  )
}

const BOARDS: Array<[string, string]> = [
  ['趕貓回家', 'a2ui/?mode=herd'],
  ['罐頭連鎖', 'a2ui/?mode=chain'],
  ['抓小偷', 'a2ui/?mode=deduce'],
  ['背信寄郵局', 'a2ui/?mode=remember'],
  ['烤箱麵包蛇', 'a2ui/?mode=bank'],
  ['站上風處躲煙', 'a2ui/?mode=wind'],
  ['停針充電', 'a2ui/?mode=charge'],
  ['吃罐頭（零貓）', 'games/zero-cat/'],
  ['一直跑下去', 'games/runner/'],
  ['貓城', 'city/'],
]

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
    home: (context) => renderHome(context, 'zh'),
    en: (context) => renderHome(context, 'en'),

    async catalog(context) {
      let lang: Lang = context.url.searchParams.get('lang') === 'en' ? 'en' : 'zh'
      let query = readQuery(context.url)
      let seed = Number(context.url.searchParams.get('seed') ?? 20261231)
      let all = await deps(context).loadCards(context.request.signal)
      let cards = filterCards(all, query.q, query.cat, query.sort as Sort, seed)
      let region = <CatalogRegion lang={lang} cards={cards} query={query} />
      // Frame reload asks for just the region; direct visits get a page.
      if (context.headers.get('x-remix-target') === 'catalog') {
        return context.render(region, { headers: { 'cache-control': CACHE.page } })
      }
      return renderPage(
        context,
        { lang, title: lang === 'en' ? 'All games | Jumi' : '全部遊戲｜焗米' },
        <SimplePage lang={lang} title={lang === 'en' ? 'All games' : '全部遊戲'}>
          {region}
        </SimplePage>,
        { cacheControl: CACHE.page },
      )
    },

    async random(context) {
      let all = await deps(context).loadCards(context.request.signal)
      let card = all[Math.floor(Math.random() * all.length)]
      return redirect(playUrl(card), {
        status: 302,
        headers: { 'cache-control': CACHE.noStore },
      })
    },

    leaderboard(context) {
      return renderPage(
        context,
        { lang: 'zh', title: '排行榜｜焗米' },
        <SimplePage lang="zh" title="排行榜">
          <p mix={css({ color: 'var(--jumi-muted)', fontWeight: 700 })}>
            分數在主站結算，這裡是入口。第一名等真人來坐。
          </p>
          <ul mix={list}>
            {BOARDS.map(([name, path]) => (
              <li key={path} mix={row}>
                <a
                  href={`${MAIN}/${path}${path.includes('?') ? '&' : '?'}utm_source=remix-ab&utm_medium=site-b`}
                  mix={plainLink}
                >
                  {name}
                </a>
                <a href={`${MAIN}/leaderboard/?utm_source=remix-ab&utm_medium=site-b`} mix={plainLink}>
                  看榜 →
                </a>
              </li>
            ))}
          </ul>
        </SimplePage>,
        { cacheControl: CACHE.staticPage },
      )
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
        { cacheControl: CACHE.staticPage },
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
