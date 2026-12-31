import snapshot from './catalog-snapshot.json' with { type: 'json' }

export const MAIN = 'https://jumi-games.pages.dev'

export interface Card {
  href: string
  cat: string
  title: string
  desc: string
  tag: string
  img: string
  alt: string
  search: string
  pin?: boolean
  is_new?: boolean
}

let cache: { at: number; cards: Card[] } | null = null

// Clone, not fork: cards come from the main site's catalog.json at
// request time (5 min cache), so A and B always show the same works.
// The bundled snapshot is only a fallback if the main site is down.
export async function loadCards(): Promise<Card[]> {
  if (cache && Date.now() - cache.at < 5 * 60_000) return cache.cards
  try {
    let res = await fetch(`${MAIN}/catalog.json`, {
      signal: AbortSignal.timeout(2500),
      headers: { 'user-agent': 'jumi-remix-ab' },
    })
    if (!res.ok) throw new Error(String(res.status))
    let data: any = await res.json()
    let by = new Map<string, Card>()
    for (let g of data.games ?? []) if (g.card) by.set('game:' + g.slug, g.card)
    for (let w of data.works ?? []) if (w.card) by.set('work:' + w.id, w.card)
    let cards = (data.home_order ?? [])
      .map((k: string) => by.get(k))
      .filter(Boolean) as Card[]
    if (cards.length < 50) throw new Error('catalog too small')
    cache = { at: Date.now(), cards }
    return cards
  } catch {
    return snapshot as Card[]
  }
}

export type Sort = 'rec' | 'new' | 'hot' | 'rand'

export function filterCards(all: Card[], q: string, cat: string, sort: Sort, randSeed = 0): Card[] {
  let cards = all.filter(
    (c) =>
      (cat === 'all' || c.cat === cat) &&
      (!q || `${c.title} ${c.desc} ${c.search} ${c.tag}`.toLowerCase().includes(q.toLowerCase())),
  )
  if (sort === 'new')
    cards = [...cards].sort((a, b) => Number(b.is_new ?? false) - Number(a.is_new ?? false))
  if (sort === 'hot')
    cards = [...cards].sort((a, b) => Number(b.pin ?? false) - Number(a.pin ?? false))
  if (sort === 'rand') {
    // Deterministic shuffle from the URL seed: shared links keep order.
    let s = randSeed || 1
    let next = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648
    cards = [...cards]
    for (let i = cards.length - 1; i > 0; i--) {
      let j = Math.floor(next() * (i + 1))
      ;[cards[i], cards[j]] = [cards[j], cards[i]]
    }
  }
  return cards
}

export function playUrl(card: Card): string {
  let sep = card.href.includes('?') ? '&' : '?'
  return `${MAIN}/${card.href}${sep}utm_source=remix-ab&utm_medium=site-b`
}

export function coverUrl(card: Card): string {
  return `${MAIN}/${card.img.replace('assets/covers/', 'assets/covers/480/')}`
}

export function cleanTitle(title: string): string {
  return title.replace(/^[\p{Extended_Pictographic}\uFE0F\s]+/u, '')
}
