import type { Handle, RemixNode } from 'remix/component'
import { ImportMap } from 'remix/component/server'

import type { DocumentAssets } from '#app/context.ts'

export interface DocumentProps {
  children?: RemixNode
  title?: string
  lang?: string
  description?: string
  // Resolved by the action per request (guide 04/11), not imported
  // here: the document stays a pure shell and tests can stub assets.
  assets: DocumentAssets
  nonce?: string
}

export function Document(handle: Handle<DocumentProps>) {
  return () => {
    let { children, title = '一句話做遊戲｜焗米', lang = 'zh-Hant', description, assets, nonce } =
      handle.props
    let { scriptEntry, stylesheetHref, stylesheets } = assets
    return (
      <html lang={lang}>
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <meta name="color-scheme" content="light" />
          <meta
            name="description"
            content={description ?? '你出句子，焗米把你變成一關，丟給朋友比誰厲害。'}
          />
          <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
          <title>{title}</title>
          <ImportMap value={scriptEntry.importMap} />
          <link rel="stylesheet" href={stylesheetHref} />
          {stylesheets.map((href) => (
            <link key={href} rel="stylesheet" href={href} />
          ))}
          {scriptEntry.preloads.map((href) => (
            <link key={href} rel="modulepreload" href={href} />
          ))}
          <script type="module" src={scriptEntry.href} nonce={nonce}></script>
        </head>
        <body>{children}</body>
      </html>
    )
  }
}
