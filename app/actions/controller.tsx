import * as s from 'remix/data-schema'
import * as checks from 'remix/data-schema/checks'
import * as f from 'remix/data-schema/form-data'
import { redirect } from 'remix/response/redirect'
import { createController } from 'remix/router'
import { css } from 'remix/component'

import { MAIN, filterCards, loadCards, playUrl, type Sort } from '#app/data.ts'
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

function variant(res: Response): Response {
  res.headers.set('x-jumi-variant', 'B-remix')
  res.headers.append('set-cookie', 'ab=b; Path=/; Max-Age=2592000; SameSite=Lax')
  return res
}

async function home(context: any, lang: Lang) {
  let query = readQuery(context.url)
  let all = await loadCards()
  let featured = [...all.filter((c) => c.pin), ...all].slice(0, 4)
  let res: Response = context.render(
    <Document
      lang={lang === 'en' ? 'en' : 'zh-Hant'}
      title={lang === 'en' ? 'One sentence becomes a game | Jumi' : '一句話做遊戲｜焗米'}
    >
      <HomePage lang={lang} featured={featured} query={query} />
    </Document>,
  )
  res.headers.set('cache-control', 'public, max-age=60')
  return variant(res)
}

const sentenceForm = f.object({
  prompt: f.field(
    s
      .string()
      .transform((value) => value.trim())
      .pipe(checks.minLength(1))
      .pipe(checks.maxLength(80)),
  ),
  lang: f.field(s.optional(s.string())),
})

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
    home: (context) => home(context, 'zh'),
    en: (context) => home(context, 'en'),

    async catalog(context) {
      let lang: Lang = context.url.searchParams.get('lang') === 'en' ? 'en' : 'zh'
      let query = readQuery(context.url)
      let seed = Number(context.url.searchParams.get('seed') ?? 20261231)
      let all = await loadCards()
      let cards = filterCards(all, query.q, query.cat, query.sort as Sort, seed)
      let region = <CatalogRegion lang={lang} cards={cards} query={query} />
      // Frame reload asks for just the region; direct visits get a page.
      if (context.headers.get('x-remix-target') === 'catalog') {
        return variant(context.render(region))
      }
      return variant(
        context.render(
          <Document lang={lang === 'en' ? 'en' : 'zh-Hant'} title={lang === 'en' ? 'All games | Jumi' : '全部遊戲｜焗米'}>
            <SimplePage lang={lang} title={lang === 'en' ? 'All games' : '全部遊戲'}>
              {region}
            </SimplePage>
          </Document>,
        ),
      )
    },

    async random(context) {
      let all = await loadCards()
      let card = all[Math.floor(Math.random() * all.length)]
      return redirect(playUrl(card), 302)
    },

    leaderboard(context) {
      return variant(
        context.render(
          <Document title="排行榜｜焗米">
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
            </SimplePage>
          </Document>,
        ),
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
      return variant(
        context.render(
          <Document title="更多｜焗米">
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
            </SimplePage>
          </Document>,
        ),
      )
    },

    health() {
      return Response.json({ ok: true, variant: 'B-remix', framework: 'remix@3' })
    },

    ab() {
      return Response.json({
        variant: 'B',
        stack: 'Remix 3 + Pitlane Vite plugin on Cloudflare Workers',
        a_site: MAIN,
        measurement:
          'Outbound game links carry utm_source=remix-ab; compare started/complete/share against main-site referrers in /api/stats.',
      })
    },

    fallback(context) {
      // Deep links cloned from A keep working: hand them to the main site.
      let path = context.url.pathname + context.url.search
      let sep = path.includes('?') ? '&' : '?'
      return redirect(`${MAIN}${path}${sep}utm_source=remix-ab&utm_medium=deeplink`, 302)
    },
  },
})

export const sentenceController = createController(routes.sentence, {
  actions: {
    index() {
      return redirect(routes.home.href())
    },
    action(context) {
      let parsed = s.parseSafe(sentenceForm, context.formData)
      if (!parsed.success) return redirect(`${routes.home.href()}?err=empty`, 303)
      let { prompt, lang } = parsed.value
      let params = new URLSearchParams({ prompt, utm_source: 'remix-ab', utm_medium: 'sentence' })
      if (lang === 'en') params.set('lang', 'en')
      return redirect(`${MAIN}/a2ui/?${params}`, 303)
    },
  },
})
