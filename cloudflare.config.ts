import { defineConfig } from 'cf/config'

// Static assets are the Vite client build output (including public/),
// so no assets directory is named here.
export default defineConfig({
  worker: {
    name: 'jumi-remix',
    entrypoint: 'app/entry.server.tsx',
    compatibilityDate: '2026-04-02',
    compatibilityFlags: ['nodejs_compat'],
  },
})
