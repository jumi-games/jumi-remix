import type { cop } from 'remix/middleware/cop'
import type { csp } from 'remix/middleware/csp'
import type { render } from 'remix/middleware/render'
import { createContextKey, type Middleware, type MiddlewareContext } from 'remix/router'

import type { Card } from '#app/data.ts'

// Dependencies the router factory injects per request. Production wires
// the Pitlane asset resolver and the live catalog fetch in
// entry.server.tsx; tests wire stubs, so router.fetch tests need no
// Vite manifest and no network (guide 13: isolate stateful app tests).
export interface DocumentAssets {
  scriptEntry: {
    href: string
    preloads: string[]
    importMap: { imports: Record<string, string> }
  }
  stylesheetHref: string
  stylesheets: string[]
}

export interface AppDeps {
  documentAssets: DocumentAssets
  loadCards: (signal?: AbortSignal) => Promise<Card[]>
}

export const depsKey = createContextKey<AppDeps>()

// Typed middleware instead of an anonymous inline function: putting it
// in the AppContext tuple is what makes context.get(depsKey),
// context.render, and getCspNonce(context) typecheck in controllers
// with no casts.
export function depsMiddleware(
  deps: AppDeps,
): Middleware<{ key: typeof depsKey; value: AppDeps }> {
  return (context, next) => {
    context.set(depsKey, deps)
    return next()
  }
}

// Entry order must match the router's middleware order, or controller
// contexts stop being assignable to it.
export type AppContext = MiddlewareContext<
  [
    ReturnType<typeof cop>,
    ReturnType<typeof csp>,
    ReturnType<typeof depsMiddleware>,
    ReturnType<typeof render>,
  ]
>

// Guide 03: augmentation targets the `remix` module. Declaring it on
// `remix/router` silently does nothing and controllers fall back to any.
declare module 'remix' {
  interface RouterTypes {
    context: AppContext
  }
}
