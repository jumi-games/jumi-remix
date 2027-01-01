import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { filterCards, playUrl, type Card } from '../data.ts'
import { routes } from '../routes.ts'

// Router-level checks run against `vite preview` (the asset manifest only
// exists inside Vite); here we pin the URL contract and catalog logic.
const cards: Card[] = [
  { href: 'city/', cat: 'game', title: '🏙️ 貓城', desc: '大城', tag: '旗艦', img: 'assets/covers/city.webp', alt: '', search: 'city', pin: true },
  { href: 'games/x/', cat: 'game', title: '新遊戲', desc: '', tag: '', img: 'assets/covers/x.webp', alt: '', search: '', is_new: true },
  { href: 'comics/y/', cat: 'comic', title: '漫畫', desc: '', tag: '', img: 'assets/covers/y.webp', alt: '', search: '' },
]

describe('remix twin site', () => {
  it('routes match the cloned URL contract', () => {
    assert.equal(routes.home.href(), '/')
    assert.equal(routes.catalog.href(), '/catalog')
    assert.equal(routes.sentence.action.href(), '/sentence')
    assert.equal(routes.sentence.action.method, 'POST')
    assert.equal(routes.games.index.href(), '/games')
    assert.equal(routes.games.category.href({ cat: 'comic' }), '/games/category/comic')
    assert.equal(routes.leaderboard.board.href({ board: 'herd' }), '/leaderboard/herd')
  })

  it('search and category filter server-side', () => {
    assert.equal(filterCards(cards, '貓城', 'all', 'rec').length, 1)
    assert.equal(filterCards(cards, '', 'comic', 'rec').length, 1)
    assert.equal(filterCards(cards, '不存在', 'all', 'rec').length, 0)
  })

  it('sorts: new first, hot first, seeded shuffle is stable', () => {
    assert.equal(filterCards(cards, '', 'all', 'new')[0].href, 'games/x/')
    assert.equal(filterCards(cards, '', 'all', 'hot')[0].href, 'city/')
    let a = filterCards(cards, '', 'all', 'rand', 42).map((c) => c.href)
    let b = filterCards(cards, '', 'all', 'rand', 42).map((c) => c.href)
    assert.deepEqual(a, b)
  })

  it('play links carry the AB marker', () => {
    assert.match(playUrl(cards[0]), /utm_source=remix-ab/)
  })
})
