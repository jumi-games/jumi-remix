import { Frame, css } from 'remix/component'
import type { Handle } from 'remix/component'

import {
  MAIN,
  cleanTitle,
  coverUrl,
  playUrl,
  type Card,
  type CategoryFilter,
  type Sort,
} from '#app/data.ts'
import { routes } from '#app/routes.ts'
import { CatalogToolbar, ConsentBanner, SentenceForm, ShareButton } from '#app/ui/islands.tsx'

export type Lang = 'zh' | 'en'

const wrap = css({ maxWidth: '1120px', margin: '0 auto', padding: '0 18px 72px', overflowX: 'clip' })
const serif = css({ fontFamily: '"Noto Serif TC", "Songti TC", serif' })

export function Awning() {
  return () => (
    <div
      aria-hidden="true"
      mix={css({
        height: '14px',
        background:
          'repeating-linear-gradient(90deg, var(--jumi-accent) 0 42px, var(--jumi-surface) 42px 84px)',
        borderBottom: '2px solid var(--jumi-ink)',
      })}
    />
  )
}

export function TopBar(handle: Handle<{ lang: Lang }>) {
  return () => {
    let en = handle.props.lang === 'en'
    let item = css({
      fontWeight: 800,
      textDecoration: 'none',
      padding: '8px 4px',
      transition: 'color 180ms var(--jumi-ease)',
      '&:hover': { color: 'var(--jumi-accent)' },
    })
    return (
      <header
        mix={css({
          display: 'flex',
          alignItems: 'center',
          gap: '10px 14px',
          flexWrap: 'wrap',
          padding: '14px 0 4px',
        })}
      >
        <a
          href={en ? routes.en.href() : routes.home.href()}
          data-rmx-prefetch="intent"
          mix={css({ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' })}
        >
          <img src="/jumi.webp" alt={en ? 'Jumi the cat' : '焗米'} width={44} height={44} mix={css({ borderRadius: '50%', border: '2px solid var(--jumi-ink)', objectFit: 'cover', objectPosition: '50% 6%' })} />
          <strong mix={[serif, css({ fontSize: '1.25rem' })]}>{en ? 'Jumi Games' : '焗米遊戲'}</strong>
        </a>
        <nav mix={css({ marginLeft: 'auto', display: 'flex', gap: '4px 14px', flexWrap: 'wrap', alignItems: 'center', fontSize: '.98rem' })}>
          <a href={routes.random.href()} mix={item}>{en ? 'Random game' : '隨機一款'}</a>
          <a href={routes.leaderboard.index.href()} data-rmx-prefetch="intent" mix={item}>{en ? 'Leaderboard' : '排行榜'}</a>
          <a href={routes.more.href()} data-rmx-prefetch="intent" mix={item}>{en ? 'More' : '更多'}</a>
          <a href={en ? routes.home.href() : routes.en.href()} data-rmx-prefetch="intent" mix={item}>{en ? '中文' : 'EN'}</a>
          <ShareButton lang={handle.props.lang} shareHref={`https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(en ? 'https://jumi-remix.catjimmy.workers.dev/en' : 'https://jumi-remix.catjimmy.workers.dev/')}`} />
        </nav>
      </header>
    )
  }
}

export function CardTile(handle: Handle<{ card: Card; big?: boolean }>) {
  return () => {
    let { card, big } = handle.props
    return (
      <a
        href={playUrl(card)}
        mix={css({
          display: 'block',
          textDecoration: 'none',
          background: 'var(--jumi-surface)',
          border: '2px solid var(--jumi-ink)',
          borderRadius: 'var(--jumi-radius)',
          overflow: 'hidden',
          boxShadow: '4px 4px 0 var(--jumi-ink)',
          transition:
            'transform var(--jumi-press-out) var(--jumi-ease-pop), box-shadow var(--jumi-press-out) var(--jumi-ease-pop)',
          '&:hover': { transform: 'translate(-1px,-1px)', boxShadow: '6px 6px 0 var(--jumi-ink)' },
          '&:active': {
            transform: 'scale(.98,.97)',
            boxShadow: '1px 1px 0 var(--jumi-ink)',
            transitionDuration: 'var(--jumi-press-in)',
          },
        })}
      >
        <img
          src={coverUrl(card)}
          alt={card.alt}
          loading={big ? 'eager' : 'lazy'}
          width={480}
          height={300}
          mix={css({ width: '100%', aspectRatio: '8 / 5', objectFit: 'cover', display: 'block', background: 'var(--jumi-line)' })}
        />
        <div mix={css({ padding: big ? '16px 18px 18px' : '12px 14px 14px' })}>
          <strong mix={css({ fontSize: big ? '1.3rem' : '1.02rem', lineHeight: 1.3, display: 'block' })}>
            {cleanTitle(card.title)}
          </strong>
          {card.tag && (
            <span mix={css({ color: 'var(--jumi-accent)', fontWeight: 800, fontSize: '.85rem' })}>
              {card.tag}
            </span>
          )}
          {big && <p mix={css({ margin: '6px 0 0', color: 'var(--jumi-muted)' })}>{card.desc}</p>}
        </div>
      </a>
    )
  }
}

const CATS: Array<[CategoryFilter, string, string]> = [
  ['all', '全部', 'All'],
  ['game', '遊戲', 'Games'],
  ['player', '玩家投稿', 'Player-made'],
  ['interactive', '互動', 'Interactive'],
  ['comic', '漫畫貼圖', 'Comics'],
]

export interface CatalogQuery {
  q: string
  cat: CategoryFilter
  sort: Sort
}

export function catalogHref(lang: Lang, query: CatalogQuery): string {
  let params = new URLSearchParams({ lang, q: query.q, cat: query.cat, sort: query.sort })
  return `${routes.games.index.href()}?${params}`
}

// Public destination is the nested category page (shareable,
// reloadable, works with no JS); data-rmx-src is the smaller frame
// request that swaps only the catalog region when JS is present.
export function categoryHref(lang: Lang, cat: CategoryFilter): string {
  let base = cat === 'all' ? routes.games.index.href() : routes.games.category.href({ cat })
  return lang === 'en' ? `${base}?lang=en` : base
}

// The frame region: rendered by /catalog, also usable as a full page.
export function CatalogRegion(
  handle: Handle<{ lang: Lang; cards: Card[]; query: CatalogQuery }>,
) {
  return () => {
    let { lang, cards, query } = handle.props
    let en = lang === 'en'
    return (
      <section aria-label={en ? 'All games' : '全部遊戲'}>
        <nav aria-label={en ? 'Categories' : '分類'} mix={css({ display: 'flex', gap: '10px', flexWrap: 'wrap' })}>
          {CATS.map(([value, zh, enLabel]) => {
            let selected = query.cat === value
            return (
              <a
                key={value}
                href={categoryHref(lang, value)}
                data-rmx-src={catalogHref(lang, { ...query, cat: value })}
                data-rmx-target="catalog"
                data-rmx-reset-scroll="manual"
                data-rmx-reset-focus="manual"
                data-rmx-prefetch="intent"
                aria-current={selected ? 'true' : undefined}
                mix={css({
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  height: 'var(--jumi-control-h)',
                  padding: '0 18px',
                  borderRadius: 'var(--jumi-r-control)',
                  border: '2px solid var(--jumi-ink)',
                  fontSize: 'var(--jumi-control-font)',
                  fontWeight: 800,
                  textDecoration: 'none',
                  background: selected ? 'var(--jumi-ink)' : 'var(--jumi-surface)',
                  color: selected ? 'var(--jumi-paper)' : 'var(--jumi-ink)',
                  boxShadow: selected ? '4px 4px 0 var(--jumi-accent)' : 'none',
                  transition:
                    'background var(--jumi-dur-select) var(--jumi-ease-emphasized), color var(--jumi-dur-select) var(--jumi-ease-emphasized), box-shadow var(--jumi-dur-select) var(--jumi-ease-emphasized), transform var(--jumi-press-out) var(--jumi-ease-pop)',
                  '&:hover': selected ? {} : { background: '#ffe9d2' },
                  '&:active': { transform: 'scale(.96,.94)', transitionDuration: 'var(--jumi-press-in)' },
                })}
              >
                {selected && <span aria-hidden="true" mix={css({ color: 'var(--jumi-accent)', fontWeight: 900 })}>✓</span>}
                {en ? enLabel : zh}
              </a>
            )
          })}
        </nav>
        <p mix={css({ color: 'var(--jumi-muted)', fontWeight: 700, margin: '14px 0' })}>
          {en ? `${cards.length} games` : `共 ${cards.length} 款`}
          {(query.q || query.cat !== 'all') && (
            <>
              {' · '}
              <a
                href={categoryHref(lang, 'all')}
                data-rmx-src={catalogHref(lang, { q: '', cat: 'all', sort: query.sort })}
                data-rmx-target="catalog"
              >
                {en ? 'Clear filters' : '清除篩選'}
              </a>
            </>
          )}
        </p>
        {cards.length === 0 ? (
          <p mix={css({ fontSize: '1.1rem', fontWeight: 700 })}>
            {en ? 'No game matches. Try another word — or hatch one above.' : '找不到。換個詞，或在上面打一句話孵一款。'}
          </p>
        ) : (
          <div
            mix={css({
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '18px',
            })}
          >
            {cards.map((card) => (
              <CardTile key={card.href + card.title} card={card} />
            ))}
          </div>
        )}
      </section>
    )
  }
}

export function FeaturedRegion(handle: Handle<{ cards: Card[] }>) {
  return () => (
    <div
      mix={css({
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '18px',
      })}
    >
      {handle.props.cards.map((card) => (
        <CardTile key={card.href} card={card} big />
      ))}
    </div>
  )
}

function CatalogFallback(handle: Handle<{ lang: Lang }>) {
  return () => (
    <p mix={css({ color: 'var(--jumi-muted)', fontWeight: 700, padding: '32px 0' })}>
      {handle.props.lang === 'en' ? 'Loading games…' : '遊戲載入中…'}
    </p>
  )
}

const EXAMPLES: Array<[string, string]> = [
  ['貓在夜市躲拖鞋', 'A cat dodges slippers at the night market'],
  ['阿嬤的布丁被貓推下桌', 'Grandma’s pudding got pushed off the table'],
  ['在捷運上搶最後一個座位', 'Fight for the last MRT seat'],
]

export function HomePage(
  handle: Handle<{
    lang: Lang
    query: CatalogQuery
    sentenceValue?: string
    sentenceError?: string
  }>,
) {
  return () => {
    let { lang, query, sentenceValue, sentenceError } = handle.props
    let en = lang === 'en'
    return (
      <>
        <Awning />
        <div mix={wrap}>
          <TopBar lang={lang} />
          <section mix={css({ padding: '14px 0 8px' })}>
            <div
              mix={css({
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1fr) min(31vw, 190px)',
                gap: '14px',
                alignItems: 'center',
              })}
            >
              <div>
                <h1 mix={[serif, css({ fontSize: 'clamp(2.35rem, 10.5vw, 4.6rem)', lineHeight: 1.08, margin: '6px 0 10px', letterSpacing: '.01em' })]}>
                  {en ? (
                    'One sentence becomes a game.'
                  ) : (
                    <>
                      一句話
                      <br />
                      做遊戲
                    </>
                  )}
                </h1>
                <p mix={css({ fontSize: '1.08rem', fontWeight: 700, margin: 0, lineHeight: 1.55 })}>
                  {en
                    ? 'Type a sentence. Jumi hatches it into a level, then you dare a friend to beat it.'
                    : '你出句子，焗米把你變成一關，再丟給朋友比誰厲害。'}
                </p>
              </div>
              <div mix={css({ position: 'relative', justifySelf: 'end', width: '100%' })}>
                <span
                  mix={css({
                    position: 'absolute',
                    left: '-14px',
                    top: '-8px',
                    zIndex: 1,
                    background: 'var(--jumi-surface)',
                    border: '2px solid var(--jumi-ink)',
                    borderRadius: '999px',
                    padding: '3px 10px',
                    fontWeight: 900,
                    fontSize: '.86rem',
                    transform: 'rotate(-4deg)',
                    whiteSpace: 'nowrap',
                  })}
                >
                  {en ? 'Throw me a sentence' : '丟一句給我'}
                </span>
              <img
                src="/jumi.webp"
                alt={en ? 'Jumi the cat' : '焗米'}
                width={208}
                height={366}
                mix={css({
                  width: '100%',
                  height: 'auto',
                  borderRadius: '18px',
                  border: '3px solid var(--jumi-ink)',
                  boxShadow: '6px 6px 0 var(--jumi-accent)',
                  objectFit: 'contain',
                  transform: 'rotate(2deg)',
                  background: 'var(--jumi-surface)',
                })}
              />
              </div>
            </div>
            <div mix={css({ maxWidth: '640px' })}>
              <SentenceForm action={routes.sentence.action.href()} lang={lang} value={sentenceValue} error={sentenceError} />
              <p mix={css({ display: 'flex', gap: '8px', flexWrap: 'wrap', margin: '8px 0 0' })}>
                {EXAMPLES.map(([zh, enText]) => {
                  let text = en ? enText : zh
                  return (
                    <a
                      key={text}
                      href={`${MAIN}/${en ? 'a2ui/?lang=en&' : 'a2ui/?'}prompt=${encodeURIComponent(text)}&utm_source=remix-ab&utm_medium=example`}
                      mix={css({
                        padding: '6px 12px',
                        border: '2px solid var(--jumi-ink)',
                        borderRadius: '999px',
                        background: 'var(--jumi-surface)',
                        fontWeight: 700,
                        fontSize: '.92rem',
                        textDecoration: 'none',
                        transition: 'background 180ms var(--jumi-ease)',
                        '&:hover': { background: '#ffe9d2' },
                      })}
                    >
                      {text}
                    </a>
                  )
                })}
              </p>
            </div>
          </section>

          <div
            aria-hidden="true"
            mix={css({
              margin: '26px -18px 6px',
              padding: '8px 0',
              background: 'var(--jumi-ink)',
              color: 'var(--jumi-paper)',
              fontWeight: 900,
              letterSpacing: '.08em',
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              transform: 'rotate(-1deg)',
            })}
          >
            {en
              ? 'EIGHT WAYS TO PLAY · HERD · CHAIN · DEDUCE · REMEMBER · BANK · WIND · CHARGE · SCOOP · '
              : '八種玩法 · 趕貓 · 連鎖 · 抓小偷 · 背信 · 麵包蛇 · 躲煙 · 充電 · 撈衣 · 趕貓 · 連鎖 · '}
          </div>

          <section aria-label={en ? 'Play now' : '現在就玩'}>
            <h2 mix={[serif, css({ fontSize: '1.9rem', margin: '28px 0 14px' })]}>
              {en ? 'Play now' : '現在就玩'}
            </h2>
{/* Streamed Frame: the shell, sentence form, and fallback ship
                before the catalog loader resolves (guide 06). */}
            <Frame
              name="featured"
              src={`${routes.games.featured.href()}?lang=${lang}`}
              fallback={<CatalogFallback lang={lang} />}
            />
          </section>

          <h2 mix={[serif, css({ fontSize: '1.9rem', margin: '40px 0 0' })]}>
            {en ? 'All games' : '全部遊戲'}
          </h2>
          <CatalogToolbar
            action={routes.games.index.href()}
            src={routes.games.index.href()}
            lang={lang}
            q={query.q}
            cat={query.cat}
            sort={query.sort}
          />
          <Frame name="catalog" src={catalogHref(lang, query)} fallback={<CatalogFallback lang={lang} />} />

          <footer mix={css({ marginTop: '56px', color: 'var(--jumi-muted)', fontWeight: 700 })}>
            <p>
              {en ? 'Jumi is an orange-white cat. Games hatch here; friends suffer together.' : '焗米是一隻橘白貓。遊戲在這裡孵，朋友一起受苦。'}
            </p>
          </footer>
        </div>
        <ConsentBanner lang={lang} />
      </>
    )
  }
}

export function SimplePage(
  handle: Handle<{ lang: Lang; title: string; children?: import('remix/component').RemixNode }>,
) {
  return () => (
    <>
      <Awning />
      <div mix={wrap}>
        <TopBar lang={handle.props.lang} />
        <h1 mix={[serif, css({ fontSize: '2.4rem', margin: '24px 0 14px' })]}>{handle.props.title}</h1>
        {handle.props.children}
      </div>
      <ConsentBanner lang={handle.props.lang} />
    </>
  )
}
