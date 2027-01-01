import type { RemixNode } from 'remix/component'

import { depsKey, type AppContext, type AppDeps } from '#app/context.ts'
import { Document } from '#app/ui/document.tsx'
import type { Lang } from '#app/ui/pages.tsx'

// Cache policy by response type (guide 15). No Set-Cookie rides on
// these responses, so public caching cannot leak a per-visitor value
// into a shared cache. stale-while-revalidate lets the edge answer
// instantly while it refreshes; stale-if-error keeps the stall open
// when the origin hiccups.
export const CACHE = {
  page: 'public, max-age=60, stale-while-revalidate=300, stale-if-error=86400',
  staticPage: 'public, max-age=300, stale-while-revalidate=3600, stale-if-error=86400',
  noStore: 'no-store',
} as const

// Structural slice every page-rendering action satisfies, including
// the sentence action whose context carries an extra formData entry
// that makes it unassignable to the exact AppContext tuple.
export interface PageContext {
  url: URL
  headers: Headers
  request: Request
  render: AppContext['render']
  get(key: typeof depsKey): AppDeps | undefined
}

export function deps(context: PageContext): AppDeps {
  let value = context.get(depsKey)
  if (!value) throw new Error('App dependencies were not installed by the router')
  return value
}

export function renderPage(
  context: PageContext,
  props: { lang: Lang; title: string },
  children: RemixNode,
  init: { status?: number; cacheControl: string; etag?: string; vary?: string; nonce?: string },
): Response {
  let headers: Record<string, string> = { 'cache-control': init.cacheControl }
  if (init.etag) headers.etag = init.etag
  if (init.vary) headers.vary = init.vary
  return context.render(
    <Document
      lang={props.lang === 'en' ? 'en' : 'zh-Hant'}
      title={props.title}
      assets={deps(context).documentAssets}
      nonce={init.nonce}
    >
      {children}
    </Document>,
    { status: init.status, headers },
  )
}

// Weak ETag from the exact inputs a region renders. Loaders compute it
// after loading, compare If-None-Match, and answer 304 with no body
// instead of re-rendering identical HTML for every revalidation.
export function etagFor(parts: Array<string | number>): string {
  let hash = 5381
  let input = parts.join('\u0000')
  for (let i = 0; i < input.length; i++) {
    hash = ((hash << 5) + hash + input.charCodeAt(i)) >>> 0
  }
  return `W/"${hash.toString(36)}-${input.length.toString(36)}"`
}

export function notModified(
  context: PageContext,
  etag: string,
  cacheControl: string,
  vary?: string,
): Response | null {
  let candidate = context.headers.get('if-none-match')
  if (!candidate) return null
  let matches = candidate
    .split(',')
    .map((value) => value.trim())
    .some((value) => value === '*' || value === etag || value === etag.replace(/^W\//, ''))
  if (!matches) return null
  let headers: Record<string, string> = { 'cache-control': cacheControl, etag }
  if (vary) headers.vary = vary
  return new Response(null, { status: 304, headers })
}
