import { css } from 'remix/component'
import { getCspNonce } from 'remix/middleware/csp'
import { createController } from 'remix/router'

import { MAIN } from '#app/data.ts'
import { CACHE, etagFor, notModified, renderPage } from '#app/page-shell.tsx'
import { routes } from '#app/routes.ts'
import { SimplePage } from '#app/ui/pages.tsx'

// Nested branch: /leaderboard and /leaderboard/:board share this
// controller, its board table, and its loader. Board ids are a union,
// so links built from BOARDS cannot point at a board that does not
// exist; an unknown :board from the wild is a real 404, not a
// redirect that hides the mistake.

export type BoardId =
  | 'herd'
  | 'chain'
  | 'deduce'
  | 'remember'
  | 'bank'
  | 'wind'
  | 'charge'
  | 'zero-cat'
  | 'runner'
  | 'city'

interface Board {
  name: string
  path: string
  blurb: string
}

const BOARDS: Record<BoardId, Board> = {
  herd: { name: '趕貓回家', path: 'a2ui/?mode=herd', blurb: '把整群貓趕進門，別讓牠們散掉。' },
  chain: { name: '罐頭連鎖', path: 'a2ui/?mode=chain', blurb: '一罐倒，整排跟著倒。' },
  deduce: { name: '抓小偷', path: 'a2ui/?mode=deduce', blurb: '看證據，抓出偷罐頭的那隻。' },
  remember: { name: '背信寄郵局', path: 'a2ui/?mode=remember', blurb: '記住順序，把信寄對格子。' },
  bank: { name: '烤箱麵包蛇', path: 'a2ui/?mode=bank', blurb: '麵包越吃越長，別咬到自己。' },
  wind: { name: '站上風處躲煙', path: 'a2ui/?mode=wind', blurb: '站對位置，煙就燻不到你。' },
  charge: { name: '停針充電', path: 'a2ui/?mode=charge', blurb: '手機剩 1%，針停綠區把三支充滿。' },
  'zero-cat': { name: '吃罐頭（零貓）', path: 'games/zero-cat/', blurb: '一隻貓都沒有，只有罐頭。' },
  runner: { name: '一直跑下去', path: 'games/runner/', blurb: '跑到不能跑為止。' },
  city: { name: '貓城', path: 'city/', blurb: '進城當市長。' },
}

const BOARD_IDS = Object.keys(BOARDS) as BoardId[]

function isBoardId(value: string): value is BoardId {
  return BOARD_IDS.includes(value as BoardId)
}

function playHref(board: Board): string {
  let sep = board.path.includes('?') ? '&' : '?'
  return `${MAIN}/${board.path}${sep}utm_source=remix-ab&utm_medium=site-b`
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
const muted = css({ color: 'var(--jumi-muted)', fontWeight: 700 })

export default createController(routes.leaderboard, {
  actions: {
    index(context) {
      let etag = etagFor(['leaderboard', ...BOARD_IDS])
      let cached = notModified(context, etag, CACHE.staticPage)
      if (cached) return cached
      return renderPage(
        context,
        { lang: 'zh', title: '排行榜｜焗米' },
        <SimplePage lang="zh" title="排行榜">
          <p mix={muted}>分數在主站結算，這裡是入口。第一名等真人來坐。</p>
          <ul mix={list}>
            {BOARD_IDS.map((id) => (
              <li key={id} mix={row}>
                <a href={routes.leaderboard.board.href({ board: id })} data-rmx-prefetch="intent" mix={plainLink}>
                  {BOARDS[id].name}
                </a>
                <a href={playHref(BOARDS[id])} mix={plainLink}>
                  去玩 →
                </a>
              </li>
            ))}
          </ul>
        </SimplePage>,
        { cacheControl: CACHE.staticPage, etag, nonce: getCspNonce(context) },
      )
    },

    board(context) {
      let id = context.params.board
      if (!isBoardId(id)) {
        return renderPage(
          context,
          { lang: 'zh', title: '沒有這個榜｜焗米' },
          <SimplePage lang="zh" title="沒有這個榜">
            <p mix={muted}>
              <a href={routes.leaderboard.index.href()}>回排行榜</a>
            </p>
          </SimplePage>,
          { status: 404, cacheControl: CACHE.noStore , nonce: getCspNonce(context) },
        )
      }
      let board = BOARDS[id]
      let etag = etagFor(['board', id, board.name, board.path])
      let cached = notModified(context, etag, CACHE.staticPage)
      if (cached) return cached
      return renderPage(
        context,
        { lang: 'zh', title: `${board.name}排行榜｜焗米` },
        <SimplePage lang="zh" title={`${board.name}排行榜`}>
          <p mix={muted}>{board.blurb}分數在主站結算，第一名等真人來坐。</p>
          <ul mix={list}>
            <li mix={row}>
              <a href={playHref(board)} mix={plainLink}>
                去玩這一款
              </a>
              <a href={`${MAIN}/leaderboard/?utm_source=remix-ab&utm_medium=site-b`} mix={plainLink}>
                看主站榜 →
              </a>
            </li>
            <li mix={row}>
              <a href={routes.leaderboard.index.href()} data-rmx-prefetch="intent" mix={plainLink}>
                ← 全部排行榜
              </a>
            </li>
          </ul>
        </SimplePage>,
        { cacheControl: CACHE.staticPage, etag, nonce: getCspNonce(context) },
      )
    },
  },
})
