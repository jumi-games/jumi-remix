import { cloudflare } from '@cloudflare/vite-plugin'
import { remix } from 'pitlane/vite-plugin-remix'
import { defineConfig } from 'vite'

// Cloudflare Workers guide composition: Pitlane handles Remix components
// and browser assets, the Cloudflare plugin owns dev/preview in workerd.
export default defineConfig({
  plugins: [remix({ serverHandler: false }), cloudflare({ viteEnvironment: { name: 'ssr' } })],
})
