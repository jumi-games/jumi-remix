import { clientEntry, css, navigate, on, ref } from 'remix/component'
import type { Handle } from 'remix/component'

// Hydrated islands only where interaction needs the browser.
// Everything else on the page stays server-rendered.

const control = css({
  height: 'var(--jumi-control-h)',
  borderRadius: 'var(--jumi-r-control)',
  border: '2px solid var(--jumi-ink)',
  fontSize: 'var(--jumi-control-font)',
  fontFamily: 'inherit',
})

export let SentenceForm = clientEntry(
  import.meta.url,
  function SentenceForm(
    handle: Handle<{ action: string; lang: 'zh' | 'en'; value?: string; error?: string }>,
  ) {
    let pending = false
    handle.queueTask(() => {
      let reset = () => {
        pending = false
        handle.update()
      }
      window.addEventListener('pageshow', reset, { signal: handle.signal })
    })
    return () => {
      let en = handle.props.lang === 'en'
      return (
        <form
          action={handle.props.action}
          method="post"
          data-rmx-document
          // Success redirects cross-origin to the main site; frame
          // navigation only follows same-origin, so this form keeps
          // document navigation and pending feedback on submit.
          mix={[
            on('submit', () => {
              pending = true
              handle.update()
            }),
            css({ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: '10px', margin: '14px 0 6px' }),
          ]}
        >
          <input type="hidden" name="lang" value={handle.props.lang} />
          <input
            id="sentence-prompt"
            name="prompt"
            required
            maxLength={80}
            defaultValue={handle.props.value}
            aria-invalid={handle.props.error ? true : undefined}
            aria-describedby={handle.props.error ? 'sentence-error' : undefined}
            placeholder={en ? 'e.g. My cat pushed every pudding off the table' : '例：貓在夜市躲拖鞋'}
            aria-label={en ? 'Type one sentence' : '打一句話'}
            mix={[
              control,
              css({
                minWidth: 0,
                padding: '0 16px',
                background: 'var(--jumi-surface)',
                color: 'var(--jumi-ink)',
              }),
            ]}
          />
          <button
            type="submit"
            disabled={pending}
            mix={[
              control,
              css({
                padding: '0 18px', whiteSpace: 'nowrap',
                background: 'var(--jumi-accent)',
                color: '#fff',
                fontWeight: 900,
                cursor: 'pointer',
                boxShadow: '4px 4px 0 var(--jumi-ink)',
                transition:
                  'transform var(--jumi-press-out) var(--jumi-ease-pop), box-shadow var(--jumi-press-out) var(--jumi-ease-pop)',
                '&:active': {
                  transform: 'scale(.96,.94)',
                  boxShadow: '1px 1px 0 var(--jumi-ink)',
                  transitionDuration: 'var(--jumi-press-in)',
                },
                '&:disabled': { opacity: 0.65, cursor: 'wait' },
              }),
            ]}
          >
            {pending ? (en ? 'Hatching…' : '孵化中…') : en ? 'Make my level' : '帶這句去孵'}
          </button>
          {handle.props.error && (
            <p
              id="sentence-error"
              role="alert"
              mix={css({ flexBasis: '100%', margin: 0, fontWeight: 800, color: '#b3261e' })}
            >
              {handle.props.error}
            </p>
          )}
        </form>
      )
    }
  },
)

export let ShareButton = clientEntry(
  import.meta.url,
  function ShareButton(handle: Handle<{ lang: 'zh' | 'en'; shareHref: string }>) {
    let label = ''
    return () => {
      let en = handle.props.lang === 'en'
      return (
        // Real link first (progressive enhancement): with no JS this
        // shares via LINE; hydrated, the click is intercepted for the
        // native share sheet / clipboard instead.
        <a
          href={handle.props.shareHref}
          mix={[
            on('click', async (event, signal) => {
              event.preventDefault()
              let url = location.href
              try {
                if (navigator.share) await navigator.share({ title: document.title, url })
                else {
                  await navigator.clipboard.writeText(url)
                  label = en ? 'Link copied' : '連結複製好了'
                  handle.update()
                  setTimeout(() => {
                    if (signal.aborted) return
                    label = ''
                    handle.update()
                  }, 2000)
                }
              } catch {
                /* user dismissed the share sheet */
              }
            }),
            control,
            css({
              display: 'inline-flex',
              alignItems: 'center',
              padding: '0 18px',
              background: 'var(--jumi-surface)',
              color: 'var(--jumi-ink)',
              fontWeight: 800,
              textDecoration: 'none',
              cursor: 'pointer',
              boxShadow: '3px 3px 0 var(--jumi-ink)',
              transition: 'transform var(--jumi-press-out) var(--jumi-ease-pop)',
              '&:active': { transform: 'scale(.96,.94)', transitionDuration: 'var(--jumi-press-in)' },
            }),
          ]}
        >
          {label || (en ? 'Share' : '分享')}
        </a>
      )
    }
  },
)

export let ConsentBanner = clientEntry(
  import.meta.url,
  function ConsentBanner(handle: Handle<{ lang: 'zh' | 'en' }>) {
    let visible = false
    handle.queueTask((signal) => {
      if (signal.aborted) return
      if (!localStorage.getItem('jumi-consent')) {
        visible = true
        handle.update()
      }
    })
    let choose = (value: string) => () => {
      localStorage.setItem('jumi-consent', value)
      visible = false
      handle.update()
    }
    return () => {
      if (!visible) return null
      let en = handle.props.lang === 'en'
      return (
        <div
          role="region"
          aria-label={en ? 'Analytics consent' : '流量統計同意'}
          mix={css({
            position: 'fixed',
            right: '14px',
            bottom: '14px',
            zIndex: 20,
            display: 'flex',
            gap: '8px',
            alignItems: 'center',
            background: 'var(--jumi-surface)',
            border: '2px solid var(--jumi-ink)',
            borderRadius: 'var(--jumi-radius)',
            boxShadow: '4px 4px 0 var(--jumi-ink)',
            padding: '10px 14px',
            fontWeight: 700,
          })}
        >
          <span>{en ? 'Count visitors?' : '數來玩的人？'}</span>
          <button type="button" mix={[on('click', choose('granted')), control, css({ padding: '0 16px', background: 'var(--jumi-accent)', color: '#fff', fontWeight: 900, cursor: 'pointer' })]}>
            {en ? 'OK' : '好，數吧'}
          </button>
          <button type="button" mix={[on('click', choose('denied')), control, css({ padding: '0 16px', background: 'var(--jumi-surface)', color: 'var(--jumi-ink)', fontWeight: 800, cursor: 'pointer' })]}>
            {en ? 'No' : '不要'}
          </button>
        </div>
      )
    }
  },
)

// Search + sort toolbar: a real GET form targeting the catalog frame.
// Without JS it submits normally; hydrated, changing sort/search
// auto-submits so only the frame reloads.
export let CatalogToolbar = clientEntry(
  import.meta.url,
  function CatalogToolbar(
    handle: Handle<{ action: string; src: string; lang: 'zh' | 'en'; q: string; cat: string; sort: string }>,
  ) {
    return () => {
      let { action, src, lang, q, cat, sort } = handle.props
      let en = lang === 'en'
      return (
        <form
          action={action}
          method="get"
          data-rmx-src={src}
          data-rmx-target="catalog"
          data-rmx-reset-scroll="manual"
          data-rmx-reset-focus="manual"
          mix={css({ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', margin: '22px 0 14px' })}
        >
          <input type="hidden" name="lang" value={lang} />
          <input type="hidden" name="cat" value={cat} />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder={en ? 'Search games…' : '搜尋遊戲…'}
            aria-label={en ? 'Search' : '搜尋'}
            mix={[
              control,
              css({ flex: '1 1 200px', minWidth: '200px', padding: '0 16px', background: 'var(--jumi-surface)', color: 'var(--jumi-ink)' }),
            ]}
          />
          <select
            name="sort"
            aria-label={en ? 'Sort' : '排序'}
            class="jumi-select"
            mix={ref((node, signal) => {
              // on('change') does not typecheck on <select> in remix 3.5
              // (Element resolves to RemixElement); ref + native listener.
              let el = node as unknown as HTMLSelectElement
              el.addEventListener(
                'change',
                () => {
                  let query = new URLSearchParams({ q, cat, sort: el.value })
                  navigate(`${action}?${query}`, {
                    target: 'catalog',
                    src: `${src}?${new URLSearchParams({ lang, q, cat, sort: el.value })}`,
                    resetScroll: 'manual',
                    resetFocus: 'manual',
                  })
                },
                { signal },
              )
            }) as never}
          >
            <option value="rec" selected={sort === 'rec'}>{en ? 'Recommended' : '推薦'}</option>
            <option value="new" selected={sort === 'new'}>{en ? 'Newest' : '最新'}</option>
            <option value="hot" selected={sort === 'hot'}>{en ? 'Featured' : '熱門'}</option>
            <option value="rand" selected={sort === 'rand'}>{en ? 'Shuffle' : '隨機洗牌'}</option>
          </select>
          <button
            type="submit"
            mix={[control, css({ padding: '0 20px', background: 'var(--jumi-surface)', color: 'var(--jumi-ink)', fontWeight: 900, cursor: 'pointer', boxShadow: '3px 3px 0 var(--jumi-ink)' })]}
          >
            {en ? 'Search' : '搜尋'}
          </button>
        </form>
      )
    }
  },
)
