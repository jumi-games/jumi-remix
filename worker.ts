import { router } from './app/router.ts'

// Edge-cache the two home pages for 60s: SSR + catalog fetch is the
// slow part, and the catalog itself only changes when A publishes.
export default {
  async fetch(request: Request, env: any, ctx: any) {
    let url = new URL(request.url)
    let cacheable =
      request.method === 'GET' &&
      (url.pathname === '/' || url.pathname === '/en') &&
      !url.search
    if (!cacheable || typeof caches === 'undefined') return router.fetch(request)
    let cache = (caches as any).default
    let hit = await cache.match(request)
    if (hit) return hit
    let res = await router.fetch(request)
    if (res.status === 200) ctx.waitUntil(cache.put(request, res.clone()))
    return res
  },
}
