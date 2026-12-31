import { createController } from 'remix/router'

import { MAIN, loadCards } from '../data.ts'
import { routes } from '../routes.ts'
import { HomePage, SimplePage } from './pages.tsx'

async function home(context: any, lang: 'zh' | 'en') {
  let q = (context.url.searchParams.get('q') ?? '').trim()
  let cat = context.url.searchParams.get('cat') ?? 'all'
  let all = await loadCards()
  let cards = all.filter(
    (c) =>
      (cat === 'all' || c.cat === cat) &&
      (!q || `${c.title} ${c.desc} ${c.search} ${c.tag}`.toLowerCase().includes(q.toLowerCase())),
  )
  let res: Response = context.render(
    <HomePage cards={cards} total={all.length} q={q} cat={cat} lang={lang} />,
  )
  res.headers.set('x-jumi-variant', 'B-remix')
  res.headers.append('set-cookie', 'ab=b; Path=/; Max-Age=2592000; SameSite=Lax')
  res.headers.set('cache-control', 'public, max-age=60')
  return res
}

const BOARDS: [string, string][] = [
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

export default createController(routes, {
  actions: {
    home: (context) => home(context, 'zh'),
    en: (context) => home(context, 'en'),
    leaderboard(context) {
      return context.render(
        <SimplePage title="排行榜｜焗米" heading="排行榜">
          <p class="sub">分數在主站結算，這裡是入口。第一名等真人來坐。</p>
          <ul class="list">
            {BOARDS.map(([name, path]) => (
              <li key={path}>
                <a href={`${MAIN}/${path}${path.includes('?') ? '&' : '?'}utm_source=remix-ab&utm_medium=site-b`}>
                  {name}
                </a>
                <a href={`${MAIN}/leaderboard/?utm_source=remix-ab&utm_medium=site-b`}>看榜 →</a>
              </li>
            ))}
          </ul>
        </SimplePage>,
      )
    },
    more(context) {
      let rows: [string, string, string][] = [
        ['一句話做遊戲', '打一句話，貓就生出一關', 'a2ui/'],
        ['焗米貓城', '進城當市長', 'city/'],
        ['全網搶同一隻貓', '所有人推同一隻焗米', 'one-cat/'],
        ['焗米死了（活動）', '獻罐頭復活她', 'died/'],
        ['排行榜', '誰最厲害', 'leaderboard/'],
        ['聊天室', '跟焗米聊天', 'chat/'],
        ['給開發者', '把焗米裝進你的 AI', 'developers/'],
        ['全部入口', '主站完整目錄', 'more/'],
      ]
      return context.render(
        <SimplePage title="更多｜焗米" heading="更多">
          <ul class="list">
            {rows.map(([name, desc, path]) => (
              <li key={path}>
                <a href={`${MAIN}/${path}?utm_source=remix-ab&utm_medium=site-b`}>{name}</a>
                <span>{desc}</span>
              </li>
            ))}
          </ul>
        </SimplePage>,
      )
    },
    health() {
      return Response.json({ ok: true, variant: 'B-remix', framework: 'remix@3' })
    },
    ab() {
      return Response.json({
        variant: 'B',
        stack: 'Remix 3 SSR on Cloudflare Workers',
        a_site: MAIN,
        measurement:
          'Outbound game links carry utm_source=remix-ab; compare started/complete/share against main-site referrers in /api/stats.',
      })
    },
    fallback(context) {
      // Deep links cloned from A keep working: hand them to the main site.
      let path = context.url.pathname + context.url.search
      let sep = path.includes('?') ? '&' : '?'
      return Response.redirect(`${MAIN}${path}${sep}utm_source=remix-ab&utm_medium=deeplink`, 302)
    },
  },
})
