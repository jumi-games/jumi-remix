import { revalidate } from 'pitlane/vite-plugin-remix/hmr'
import { run } from 'remix/component'

let app = run({
  async loadModule(moduleUrl, exportName) {
    let mod = await import(/* @vite-ignore */ moduleUrl)
    let exported = mod[exportName]
    if (typeof exported !== 'function') {
      throw new TypeError(`Expected export '${exportName}' from '${moduleUrl}' to be a function`)
    }
    return exported
  },
})

app.addEventListener('error', (event) => {
  console.error('Component error:', event.error)
})

if (import.meta.hot) {
  import.meta.hot.on('server:update', () => revalidate(app))
}

await app.ready()
