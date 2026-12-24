import path from 'path'
import { existsSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ isSsrBuild }) => ({
  base: '/katakana-reader/',
  build: isSsrBuild ? { outDir: '.prerender', copyPublicDir: false } : {},
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'preview-lesson-pages',
      configurePreviewServer({ middlewares, config }) {
        // Mirror the host's clean URLs before Vite falls back to the home page.
        middlewares.use((req, _res, next) => {
          const pathname = req.url?.split('?')[0] ?? ''
          const { base, build } = config
          if (pathname === base.slice(0, -1)) req.url = base
          if (pathname.startsWith(base)) {
            const slug = pathname.slice(base.length)
            if (/^[a-z-]+$/.test(slug) && existsSync(path.join(build.outDir, slug, 'index.html'))) {
              req.url = pathname + '/index.html'
            }
          }
          next()
        })
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
}))
