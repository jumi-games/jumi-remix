import { createRouter, type RouterContext } from 'remix/router'
import { render } from 'remix/middleware/render'

import controller from './actions/controller.tsx'
import { routes } from './routes.ts'

// SSR-only on purpose: no client bundle, so the same router runs in
// Node (server.ts) and Cloudflare Workers (worker.ts) unchanged.
export const router = createRouter({
  middleware: [render()],
})

export type AppContext = RouterContext<typeof router>

declare module 'remix' {
  interface RouterTypes {
    context: AppContext
  }
}

router.map(routes, controller)
