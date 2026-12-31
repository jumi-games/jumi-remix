import { assets, scriptEntry, stylesheetHref, stylesheets } from '#app/assets.ts'
import { loadCards } from '#app/data.ts'
import { createAppRouter } from '#app/router.ts'

// Production wiring only: Pitlane asset resolver + live catalog.
// Static files (public/ + client build) are served by Cloudflare's
// asset layer before the Worker runs, so no staticFiles() here.
let router = createAppRouter({
  assets,
  documentAssets: { scriptEntry, stylesheetHref, stylesheets },
  loadCards,
})

// Server boundary (guide 12): uncaught action/middleware/render
// errors become a generic 500; details go to the log, not the page.
// An aborted request is cancellation, not a server failure.
export default {
  async fetch(request: Request): Promise<Response> {
    try {
      return await router.fetch(request)
    } catch (error) {
      if (request.signal.aborted) throw error
      console.error('Unhandled error:', error)
      return new Response('Internal Server Error', {
        status: 500,
        headers: { 'cache-control': 'no-store', 'content-type': 'text/plain; charset=utf-8' },
      })
    }
  },
}

if (import.meta.hot) {
  import.meta.hot.accept()
}
