import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { handleCms } from './server/cmsApi.mjs'

export default defineConfig({
  plugins: [react(), { name: 'cms-preview-api', configureServer(server) { server.middlewares.use((request, response, next) => { void handleCms(request, response, next) }) } }],
})
