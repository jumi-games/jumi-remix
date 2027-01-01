import { getCspNonce } from 'remix/middleware/csp'
import { createController } from 'remix/router'

import {
  filterCards,
  isCategory,
  isCategoryFilter,
  isSort,
  type Category,
} from '#app/data.ts'
import { CACHE, deps, etagFor, notModified, renderPage, type PageContext } from '#app/page-shell.tsx'
import { routes } from '#app/routes.ts'
import {
  CatalogRegion,
  FeaturedRegion,
  SimplePage,
  type CatalogQuery,
  type Lang,
} from '#app/ui/pages.tsx'

// Route-owned loader + actions (Remix 3's loader/action colocation):
// everything /games/* needs to load, validate, cache, and render
// lives in this branch. The root controller only delegates the legacy
// /catalog URL here.

const CATEGORY_LABELS: Record<Category, [string, string]> = {
  game: ['遊戲', 'Games'],
  player: ['玩家投稿', 'Player-made'],
  interactive: ['互動', 'Interactive'],
  comic: ['漫畫貼圖', 'Comics'],
}

function readLang(context: PageContext): Lang {
  return context.url.searchParams.get('lang') === 'en' ? 'en' : 'zh'
}

export function readCatalogQuery(url: URL): CatalogQuery {
  let cat = url.searchParams.get('cat') ?? 'all'
  let sort = url.searchParams.get('sort') ?? 'rec'
  return {
    q: (url.searchParams.get('q') ?? '').trim().slice(0, 80),
    cat: isCategoryFilter(cat) ? cat : 'all',
    sort: isSort(sort) ? sort : 'rec',
  }
}

function isFrameRequest(context: PageContext): boolean {
  return context.headers.get('x-remix-target') === 'catalog'
}

// Same URL serves a full document and a frame region, so caches must
// key on the frame headers or a region could be served as a page.
const FRAME_VARY = 'x-remix-frame, x-remix-target'

export async function renderCatalog(
  context: PageContext,
  nonce: string | undefined,
  query: CatalogQuery,
  lang: Lang,
  title?: string,
): Promise<Response> {
  let seed = Number(context.url.searchParams.get('seed') ?? 20261231)
  let all = await deps(context).loadCards(context.request.signal)
  let cards = filterCards(all, query.q, query.cat, query.sort, seed)
  let etag = etagFor([
    lang,
    query.q,
    query.cat,
    query.sort,
    seed,
    isFrameRequest(context) ? 'frame' : 'page',
    ...cards.map((card) => `${card.href}:${card.title}`),
  ])
  let cached = notModified(context, etag, CACHE.page, FRAME_VARY)
  if (cached) return cached

  let region = <CatalogRegion lang={lang} cards={cards} query={query} />
  if (isFrameRequest(context)) {
    return context.render(region, {
      headers: { 'cache-control': CACHE.page, etag, vary: FRAME_VARY },
    })
  }
  return renderPage(
    context,
    {
      lang,
      title: title ?? (lang === 'en' ? 'All games | Jumi' : '全部遊戲｜焗米'),
    },
    <SimplePage lang={lang} title={title?.replace(/｜焗米$| \| Jumi$/, '') ?? (lang === 'en' ? 'All games' : '全部遊戲')}>
      {region}
    </SimplePage>,
    { cacheControl: CACHE.page, etag, vary: FRAME_VARY, nonce },
  )
}

export default createController(routes.games, {
  actions: {
    index(context) {
      return renderCatalog(context, getCspNonce(context), readCatalogQuery(context.url), readLang(context))
    },

    async featured(context) {
      let lang = readLang(context)
      let all = await deps(context).loadCards(context.request.signal)
      let cards = [...all.filter((card) => card.pin), ...all].slice(0, 4)
      let etag = etagFor(['featured', lang, ...cards.map((card) => card.href)])
      let cached = notModified(context, etag, CACHE.page)
      if (cached) return cached
      // Frame region only; direct visits get the same region, which is
      // still useful HTML with working play links.
      return context.render(<FeaturedRegion cards={cards} />, {
        headers: { 'cache-control': CACHE.page, etag },
      })
    },

    category(context) {
      let lang = readLang(context)
      let cat = context.params.cat
      if (!isCategory(cat)) {
        return renderPage(
          context,
          { lang, title: lang === 'en' ? 'No such shelf | Jumi' : '沒有這一格｜焗米' },
          <SimplePage lang={lang} title={lang === 'en' ? 'No such shelf' : '沒有這一格'}>
            <p>
              <a href={routes.games.index.href()}>
                {lang === 'en' ? 'Back to all games' : '回全部遊戲'}
              </a>
            </p>
          </SimplePage>,
          { status: 404, cacheControl: CACHE.noStore, nonce: getCspNonce(context) },
        )
      }
      let [zh, en] = CATEGORY_LABELS[cat]
      return renderCatalog(
        context,
        getCspNonce(context),
        { q: '', cat, sort: 'rec' },
        lang,
        lang === 'en' ? `${en} | Jumi` : `${zh}｜焗米`,
      )
    },
  },
})
