import * as s from 'remix/data-schema'
import * as checks from 'remix/data-schema/checks'
import * as f from 'remix/data-schema/form-data'

export const sentenceForm = f.object({
  prompt: f.field(
    s
      .string()
      .transform((value) => value.trim())
      .pipe(checks.minLength(1))
      .pipe(checks.maxLength(80)),
  ),
  lang: f.field(s.optional(s.string())),
})
