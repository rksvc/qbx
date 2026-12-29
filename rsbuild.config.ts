import { defineConfig } from '@rsbuild/core'
import { pluginPreact } from '@rsbuild/plugin-preact'

export default defineConfig({
  plugins: [pluginPreact()],
  html: { title: 'QBX', favicon: './src/favicon.svg' },
  server: { host: '127.0.0.1', proxy: { '/api': 'http://localhost:1234' } },
})
