import { asyncContext } from 'remix/middleware/async-context'
import { formData } from 'remix/middleware/form-data'
import { render } from 'remix/middleware/render'
import { createRouter, type MiddlewareContext } from 'remix/router'

import controller, { sentenceController } from '#app/actions/controller.tsx'
import { assets } from '#app/assets.ts'
import { routes } from '#app/routes.ts'

// Static files (public/ + client build) are served by Cloudflare's asset
// layer before the Worker runs, so no staticFiles() middleware here.
type AppContext = MiddlewareContext<
  [ReturnType<typeof formData>, ReturnType<typeof render>]
>

declare module 'remix/router' {
  interface RouterTypes {
    context: AppContext
  }
}

export let router = createRouter<AppContext>({
  middleware: [formData(), asyncContext(), render({ assets })],
})

router.map(routes.sentence, sentenceController)
router.map(routes, controller)

export default router

if (import.meta.hot) {
  import.meta.hot.accept()
}
