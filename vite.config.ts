import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { contentPlugin } from './scripts/content/vitePlugin.mjs'
import { themeColorPlugin } from './scripts/themeColor.mjs'

export default defineConfig({
  plugins: [react(), contentPlugin(), themeColorPlugin()],
})
