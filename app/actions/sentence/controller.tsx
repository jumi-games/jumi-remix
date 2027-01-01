import * as s from 'remix/data-schema'
import { getCspNonce } from 'remix/middleware/csp'
import { formData } from 'remix/middleware/form-data'
import { redirect } from 'remix/response/redirect'
import { createController } from 'remix/router'

import { renderHome } from '#app/actions/controller.tsx'
import { MAIN } from '#app/data.ts'
import { routes } from '#app/routes.ts'
import type { Lang } from '#app/ui/pages.tsx'

import { sentenceForm } from './schema.ts'

// Route-owned controller (guide 02): routes.sentence lives here, so
// `remix doctor` and `remix routes` agree with the file tree.
export default createController(routes.sentence, {
  actions: {
    // form() pairs a GET page with the POST action at the same URL;
    // the form itself lives on the home page, so render that page.
    index(context) {
      let lang: Lang = context.url.searchParams.get('lang') === 'en' ? 'en' : 'zh'
      return renderHome(context, getCspNonce(context), lang)
    },
    action: {
      // Only this action parses a body, so formData() hangs here
      // instead of the router stack (guide 03).
      middleware: [formData()],
      async handler(context) {
        let parsed = s.parseSafe(sentenceForm, context.formData)
        if (!parsed.success) {
          // Guide 09: render the failure with the form at 400 and
          // preserve the submitted value; redirecting would lose both.
          let raw = context.formData.get('prompt')
          let lang: Lang = context.formData.get('lang') === 'en' ? 'en' : 'zh'
          return renderHome(context, getCspNonce(context), lang, {
            sentenceValue: typeof raw === 'string' ? raw : '',
            sentenceError:
              lang === 'en'
                ? 'Type one sentence first (up to 80 characters).'
                : '先打一句話（最多 80 字）。',
            status: 400,
          })
        }
        let { prompt, lang } = parsed.value
        let params = new URLSearchParams({
          prompt,
          utm_source: 'remix-ab',
          utm_medium: 'sentence',
        })
        if (lang === 'en') params.set('lang', 'en')
        return redirect(`${MAIN}/a2ui/?${params}`, 303)
      },
    },
  },
})
