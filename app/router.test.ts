import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import type { Card } from './data.ts'
import { createAppRouter } from './router.ts'
import { routes } from './routes.ts'

// Router tests at the Fetch boundary (guide 13): same middleware and
// controllers as production, stubbed assets and catalog, no network.
const cards: Card[] = [
  {
    href: 'city/',
    cat: 'game',
    title: '貓城',
    desc: '大城',
    tag: '旗艦',
    img: 'assets/covers/city.webp',
    alt: '',
    search: 'city',
    pin: true,
  },
]

function testRouter(loadCards: () => Promise<Card[]> = async () => cards) {
  return createAppRouter({
    assets: {
      getScriptEntry: async () => ({
        href: '/entry.js',
        preloads: [],
        importMap: { imports: {} },
      }),
    },
    documentAssets: {
      scriptEntry: { href: '/entry.js', preloads: [], importMap: { imports: {} } },
      stylesheetHref: '/app.css',
      stylesheets: [],
    },
    loadCards,
  })
}

const origin = 'https://remix.test'

describe('router', () => {
  it('home renders with CSP nonce matching the entry script, no cookie', async () => {
    let response = await testRouter().fetch(new Request(new URL(routes.home.href(), origin)))
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('set-cookie'), null)
    assert.match(response.headers.get('cache-control') ?? '', /public, max-age=60/)
    assert.match(response.headers.get('cache-control') ?? '', /stale-while-revalidate=300/)
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff')
    let csp = response.headers.get('content-security-policy') ?? ''
    let nonce = csp.match(/'nonce-([^']+)'/)?.[1]
    assert.ok(nonce, 'CSP carries a nonce')
    let html = await response.text()
    assert.ok(html.includes(`<script type="module" src="/entry.js" nonce="${nonce}"`))
    assert.match(html, /一句話做遊戲/)
  })

  it('catalog frame request returns only the region', async () => {
    let response = await testRouter().fetch(
      new Request(new URL(routes.catalog.href(), origin), {
        headers: { 'x-remix-frame': 'true', 'x-remix-target': 'catalog' },
      }),
    )
    assert.equal(response.status, 200)
    let html = await response.text()
    assert.doesNotMatch(html, /<html/)
    assert.match(html, /貓城/)
  })

  it('sentence POST redirects 303 to the main generator', async () => {
    let formData = new FormData()
    formData.set('prompt', '貓在夜市躲拖鞋')
    let response = await testRouter().fetch(
      new Request(new URL(routes.sentence.action.href(), origin), {
        method: 'POST',
        body: formData,
        headers: { 'sec-fetch-site': 'same-origin' },
      }),
    )
    assert.equal(response.status, 303)
    assert.match(response.headers.get('location') ?? '', /jumi-games\.pages\.dev\/a2ui\//)
  })

  it('sentence validation failure renders 400 with the value preserved', async () => {
    let formData = new FormData()
    formData.set('prompt', '   ')
    let response = await testRouter().fetch(
      new Request(new URL(routes.sentence.action.href(), origin), {
        method: 'POST',
        body: formData,
        headers: { 'sec-fetch-site': 'same-origin' },
      }),
    )
    assert.equal(response.status, 400)
    let html = await response.text()
    assert.match(html, /role="alert"/)
    assert.match(html, /aria-describedby="sentence-error"/)
  })

  it('cross-origin POST is rejected by cop()', async () => {
    let formData = new FormData()
    formData.set('prompt', 'x')
    let response = await testRouter().fetch(
      new Request(new URL(routes.sentence.action.href(), origin), {
        method: 'POST',
        body: formData,
        headers: { 'sec-fetch-site': 'cross-site' },
      }),
    )
    assert.equal(response.status, 403)
  })

  it('health is no-store and deep links hand off to the main site', async () => {
    let router = testRouter()
    let health = await router.fetch(new Request(new URL(routes.health.href(), origin)))
    assert.equal(health.headers.get('cache-control'), 'no-store')
    let deep = await router.fetch(new Request(new URL('/games/zero-cat/', origin)))
    assert.equal(deep.status, 302)
    assert.match(deep.headers.get('location') ?? '', /utm_source=remix-ab/)
  })

  it('nested games and leaderboard routes own typed params', async () => {
    let router = testRouter()
    assert.equal(routes.games.category.href({ cat: 'game' }), '/games/category/game')
    assert.equal(routes.leaderboard.board.href({ board: 'charge' }), '/leaderboard/charge')

    let category = await router.fetch(
      new Request(new URL(routes.games.category.href({ cat: 'game' }), origin)),
    )
    assert.equal(category.status, 200)
    assert.match(await category.text(), /貓城/)

    let unknownCategory = await router.fetch(
      new Request(new URL(routes.games.category.href({ cat: 'nope' }), origin)),
    )
    assert.equal(unknownCategory.status, 404)

    let board = await router.fetch(
      new Request(new URL(routes.leaderboard.board.href({ board: 'charge' }), origin)),
    )
    assert.equal(board.status, 200)
    assert.match(await board.text(), /停針充電/)

    let unknownBoard = await router.fetch(
      new Request(new URL(routes.leaderboard.board.href({ board: 'nope' }), origin)),
    )
    assert.equal(unknownBoard.status, 404)
  })

  it('catalog responses revalidate with ETag and vary by frame target', async () => {
    let router = testRouter()
    let first = await router.fetch(
      new Request(new URL(routes.games.index.href(), origin), {
        headers: { 'x-remix-frame': 'true', 'x-remix-target': 'catalog' },
      }),
    )
    let etag = first.headers.get('etag')
    assert.ok(etag, 'catalog carries an ETag')
    assert.match(first.headers.get('vary') ?? '', /x-remix-target/i)
    await first.text()

    let second = await router.fetch(
      new Request(new URL(routes.games.index.href(), origin), {
        headers: {
          'x-remix-frame': 'true',
          'x-remix-target': 'catalog',
          'if-none-match': etag,
        },
      }),
    )
    assert.equal(second.status, 304)
    assert.equal(await second.text(), '')
  })

  it('home shell streams before catalog data resolves, forms work without JS', async () => {
    let resolveCards!: (value: Card[]) => void
    let pending = new Promise<Card[]>((resolve) => {
      resolveCards = resolve
    })
    let response = await testRouter(() => pending).fetch(
      new Request(new URL(routes.home.href(), origin)),
    )
    assert.equal(response.status, 200)
    assert.ok(response.body)
    let reader = response.body.getReader()
    let decoder = new TextDecoder()
    let first = ''
    while (!first.includes('遊戲載入中')) {
      let chunk = await reader.read()
      assert.equal(chunk.done, false, 'stream stays open while catalog loads')
      first += decoder.decode(chunk.value, { stream: true })
    }
    assert.match(first, /一句話做遊戲/)
    assert.match(first, /<form[^>]+action="\/sentence"[^>]+method="post"/)
    assert.doesNotMatch(first, /貓城/)

    resolveCards(cards)
    let rest = first
    for (;;) {
      let chunk = await reader.read()
      if (chunk.done) break
      rest += decoder.decode(chunk.value, { stream: true })
    }
    assert.match(rest, /貓城/)
    assert.match(rest, /href="\/games\/category\/game"/)
  })
})
