import { copyFileSync, readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/** The first opens with a double-click; GitHub Pages serves the second. */
const OUTPUT_FILES = ['Enzo Inventory.html', 'index.html']

/**
 * Puts the scripts, styles and icon inside index.html, and copies the result to
 * OUTPUT_FILES. Browsers block separate script files on pages opened from
 * disk, so this is what makes the app work with a double-click.
 */
function standalone(): Plugin {
  return {
    name: 'standalone',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const page = bundle['index.html']
      if (page?.type !== 'asset') throw new Error('index.html is missing from the build')
      let html = String(page.source)

      const inline = (tag: RegExp, replacement: string) => {
        if (!tag.test(html)) throw new Error(`Nothing in index.html matches ${tag}`)
        html = html.replace(tag, () => replacement)
      }

      for (const [name, file] of Object.entries(bundle)) {
        if (file.type === 'chunk') {
          const code = file.code.replaceAll('</script', '<\\/script')
          inline(/<script[^>]*\ssrc=[^>]*><\/script>/, `<script type="module">${code}</script>`)
          delete bundle[name]
        } else if (name.endsWith('.css')) {
          inline(/<link rel="stylesheet"[^>]*>/, `<style>${String(file.source)}</style>`)
          delete bundle[name]
        }
      }
      const icon = readFileSync('public/favicon.svg').toString('base64')
      inline(/\/favicon\.svg/, `data:image/svg+xml;base64,${icon}`)
      page.source = html
    },
    writeBundle() {
      for (const file of OUTPUT_FILES) copyFileSync('dist/index.html', file)
    },
  }
}

export default defineConfig({
  // The source page is src/index.html, because the one in this folder is the built app.
  root: 'src',
  publicDir: '../public',
  plugins: [react(), standalone()],
  // Browser storage belongs to one address, so a different port would look empty.
  server: { port: 5174, strictPort: true },
  // Fonts go inside the stylesheet too.
  build: { outDir: '../dist', emptyOutDir: true, assetsInlineLimit: () => true },
})
