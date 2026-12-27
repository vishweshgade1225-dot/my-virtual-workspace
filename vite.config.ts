import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/** Link previews need full addresses. Netlify provides the site's address as URL at build time. */
const absoluteUrls = (site = process.env.URL?.replace(/\/$/, '')): Plugin => ({
  name: 'absolute-urls',
  apply: 'build',
  transformIndexHtml: (html) =>
    site
      ? html
          .replace('content="/og.jpg"', `content="${site}/og.jpg"`)
          .replace('</head>', `  <meta property="og:url" content="${site}/" />\n    <link rel="canonical" href="${site}/" />\n  </head>`)
      : html,
})

export default defineConfig({
  plugins: [react(), tailwindcss(), absoluteUrls()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { port: 5180, strictPort: true },
  preview: { port: 5181, strictPort: true },
  build: { chunkSizeWarningLimit: 1200 },
})
