import { cop } from 'remix/middleware/cop'
import { csp } from 'remix/middleware/csp'
import { render } from 'remix/middleware/render'
import { createRouter, type Middleware } from 'remix/router'

import controller from '#app/actions/controller.tsx'
import gamesController from '#app/actions/games/controller.tsx'
import leaderboardController from '#app/actions/leaderboard/controller.tsx'
import sentenceController from '#app/actions/sentence/controller.tsx'
import { depsMiddleware, type AppDeps } from '#app/context.ts'
import { MAIN } from '#app/data.ts'
import { routes } from '#app/routes.ts'

// The router is a factory so tests get the same middleware stack and
// controller mappings as production with stubbed dependencies
// (guide 13). entry.server.tsx is the only production wiring.
export interface AppRouterOptions extends AppDeps {
  // render({ assets }) only needs getScriptEntry (guide 11); the
  // Pitlane resolver satisfies this in production.
  assets: {
    getScriptEntry: (id: string) => Promise<AppDeps['documentAssets']['scriptEntry']>
  }
}

// Response wrapper: security headers on every response, including
// early ones from cop() (guide 03: wrapper before what it wraps).
function securityHeaders(): Middleware {
  return async (_context, next) => {
    let response = await next()
    response.headers.set('x-jumi-variant', 'B-remix')
    response.headers.set('referrer-policy', 'strict-origin-when-cross-origin')
    response.headers.set('x-content-type-options', 'nosniff')
    response.headers.set('permissions-policy', 'camera=(), microphone=(), geolocation=()')
    return response
  }
}

export function createAppRouter(options: AppRouterOptions) {
  let router = createRouter({
    middleware: [
      securityHeaders(),
      // Tokenless cross-origin protection for the one POST route;
      // no session exists to protect with synchronizer tokens
      // (guide 10). Runs before form parsing.
      cop(),
      csp({
        policy({ nonce }) {
          return {
            defaultSrc: ["'self'"],
            scriptSrc: [`'nonce-${nonce}'`, "'strict-dynamic'"],
            styleSrc: [`'nonce-${nonce}'`, "'self'"],
            imgSrc: ["'self'", 'data:', MAIN],
            connectSrc: ["'self'"],
            fontSrc: ["'self'", 'data:'],
            formAction: ["'self'"],
            baseUri: ["'self'"],
            objectSrc: ["'none'"],
            frameAncestors: ["'none'"],
          }
        },
      }),
      depsMiddleware(options),
      render({
        assets: options.assets,
        onError: (error) => console.error('Render error:', error),
      }),
    ],
  })

  // Each nested branch maps its own controller; the root controller
  // owns only root leaves (guide 02).
  router.map(routes, controller)
  router.map(routes.games, gamesController)
  router.map(routes.leaderboard, leaderboardController)
  router.map(routes.sentence, sentenceController)
  return router
}
