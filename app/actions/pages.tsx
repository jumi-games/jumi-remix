import type { Handle } from 'remix/component'
import { MAIN, cleanTitle, coverUrl, playUrl, type Card } from '../data.ts'
import { Document } from './document.tsx'

const CATS: [string, string, string][] = [
  ['all', '全部', 'All'],
  ['game', '遊戲', 'Games'],
  ['inter', '互動', 'Interactive'],
  ['comic', '漫畫', 'Comics'],
  ['tool', '工具', 'Tools'],
]

function Chrome(handle: Handle<{ lang: 'zh' | 'en'; children?: any }>) {
  return () => {
  let props = handle.props
  let en = props.lang === 'en'
  return (
    <>
      <div class="awning"></div>
      <header class="topbar">
        <a class="brand" href={en ? '/en' : '/'}>焗米</a>
        <span class="badge-b">{en ? 'New site B' : '新版試玩站 B'}</span>
        <nav>
          <a href={en ? '/' : '/en'}>{en ? '中文' : 'EN'}</a>
          <a href="/leaderboard">{en ? 'Leaderboard' : '排行榜'}</a>
          <a href="/more">{en ? 'More' : '更多'}</a>
          <a href={`${MAIN}/?utm_source=remix-ab&utm_medium=back-to-a`}>{en ? 'Old site A' : '回舊站 A'}</a>
        </nav>
      </header>
      {props.children}
      <footer>
        {en
          ? 'Same cat, same games — this is the Remix-built twin. Games open on the main site.'
          : '同一隻貓、同一批遊戲——這是 Remix 蓋的雙胞胎站，遊戲在主站打開。'}
      </footer>
    </>
  )
  }
}

function CardTile(handle: Handle<{ card: Card }>) {
  return () => {
  let c = handle.props.card
  return (
    <a class="card" href={playUrl(c)}>
      <img src={coverUrl(c)} alt={c.alt || cleanTitle(c.title)} loading="lazy" width="480" height="300" />
      <div class="body">
        <div class="title">{cleanTitle(c.title)}</div>
        <div class="desc">{c.desc}</div>
        {c.tag ? <span class="tag">{c.tag}</span> : null}
      </div>
    </a>
  )
  }
}

export function HomePage(
  handle: Handle<{ cards: Card[]; total: number; q: string; cat: string; lang: 'zh' | 'en' }>,
) {
  return () => {
  let props = handle.props
  let en = props.lang === 'en'
  let featured = props.cards.slice(0, 6)
  let rest = props.q || props.cat !== 'all' ? props.cards : props.cards.slice(6)
  let base = en ? '/en' : '/'
  return (
    <Document
      lang={en ? 'en' : 'zh-Hant'}
      title={en ? 'One Sentence Becomes a Game | Jumi' : '一句話做遊戲｜焗米孵怪給你玩'}
      description={
        en
          ? 'Type one sentence. Jumi turns you into a level. Send the same board to a friend.'
          : '你出句子，焗米把你變成一關，丟給朋友比誰厲害。'
      }
    >
      <Chrome lang={props.lang}>
        <main class="wrap">
          <section class="hero">
            <div>
              <h1>{en ? <>One sentence<br />becomes a game.</> : <>一句話<br />做遊戲。</>}</h1>
              <p>
                {en
                  ? 'You type the sentence, Jumi turns you into a level. Seven ways to play — then trap a friend on the same board.'
                  : '你出句子，焗米挑七種玩法之一把你變成一關，丟給朋友比誰厲害。'}
              </p>
              <form class="sentence" method="get" action={`${MAIN}/a2ui/`}>
                <input type="hidden" name="utm_source" value="remix-ab" />
                <input type="hidden" name="utm_medium" value="site-b" />
                {en ? <input type="hidden" name="lang" value="en" /> : null}
                <input
                  name="prompt"
                  placeholder={en ? 'e.g. My cat pushed every pudding off the table' : '例：貓在夜市躲拖鞋'}
                  aria-label={en ? 'Type one sentence' : '打一句話'}
                />
                <button class="btn" type="submit">{en ? 'Make my level' : '帶這句去孵'}</button>
              </form>
              <div class="chips">
                <a class="chip" href={`${MAIN}/city/?utm_source=remix-ab&utm_medium=site-b`}>
                  {en ? 'Be mayor of Cat City' : '進貓城當市長'}
                </a>
                <a class="chip" href={`${MAIN}/one-cat/?utm_source=remix-ab&utm_medium=site-b`}>
                  {en ? 'Whole internet, one cat' : '全網搶同一隻貓'}
                </a>
                <a class="chip" href={`${MAIN}/died/?utm_source=remix-ab&utm_medium=site-b`}>
                  {en ? 'Jumi died (not really)' : '焗米死了（假的）'}
                </a>
              </div>
            </div>
            <img class="cat" src="/jumi.webp" alt={en ? 'Jumi, orange-and-white cat' : '焗米，橘白貓'} />
          </section>

          <div class="marquee" aria-hidden="true">
            <span>
              {en
                ? 'Herd cats home ✦ Chain cans ✦ Catch the thief ✦ Memorize the mail ✦ Bake the bread snake ✦ Stand upwind ✦ Stop the needle ✦ Herd cats home ✦ Chain cans ✦ Catch the thief ✦ Memorize the mail ✦ Bake the bread snake ✦ Stand upwind ✦ Stop the needle ✦ '
                : '趕貓回家 ✦ 罐頭連鎖 ✦ 抓小偷 ✦ 背信寄郵局 ✦ 烤箱麵包蛇 ✦ 站上風處躲煙 ✦ 停針充電 ✦ 趕貓回家 ✦ 罐頭連鎖 ✦ 抓小偷 ✦ 背信寄郵局 ✦ 烤箱麵包蛇 ✦ 站上風處躲煙 ✦ 停針充電 ✦ '}
            </span>
          </div>

          {!props.q && props.cat === 'all' ? (
            <>
              <h2>{en ? 'Play now' : '現在就玩'}</h2>
              <p class="sub">{en ? 'Start with one of these.' : '先選一個，玩完再丟給朋友。'}</p>
              <div class="grid">
                {featured.map((c) => (
                  <CardTile key={c.href} card={c} />
                ))}
              </div>
            </>
          ) : null}

          <h2>{en ? 'Find a game' : '找一款玩'}</h2>
          <form class="toolbar" method="get" action={base}>
            <input
              type="search"
              name="q"
              value={props.q}
              placeholder={en ? 'Search games…' : '搜尋遊戲…'}
              aria-label={en ? 'Search' : '搜尋'}
            />
            <input type="hidden" name="cat" value={props.cat} />
            <button class="btn ghost" type="submit">{en ? 'Search' : '搜尋'}</button>
            <span class="count">
              {props.cards.length} / {props.total}
            </span>
          </form>
          <div class="chips" role="group" aria-label={en ? 'Categories' : '分類'}>
            {CATS.map(([key, zh, enLabel]) => (
              <a
                key={key}
                class="chip"
                aria-current={props.cat === key ? 'true' : undefined}
                href={`${base}?cat=${key}${props.q ? `&q=${encodeURIComponent(props.q)}` : ''}`}
              >
                {en ? enLabel : zh}
              </a>
            ))}
          </div>
          <div class="grid">
            {rest.map((c) => (
              <CardTile key={c.href} card={c} />
            ))}
          </div>
          {rest.length === 0 ? <p class="sub">{en ? 'No match. The cat shrugs.' : '找不到，貓聳肩。'}</p> : null}
        </main>
      </Chrome>
    </Document>
  )
  }
}

export function SimplePage(handle: Handle<{ title: string; heading: string; children?: any }>) {
  return () => {
  let props = handle.props
  return (
    <Document title={props.title}>
      <Chrome lang="zh">
        <main class="wrap">
          <h2>{props.heading}</h2>
          {props.children}
        </main>
      </Chrome>
    </Document>
  )
  }
}
