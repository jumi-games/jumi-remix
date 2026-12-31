import { createContextKey } from 'remix/router'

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
