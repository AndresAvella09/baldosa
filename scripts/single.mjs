// Empaqueta dist/ en un solo archivo, dist/baldosa.html: se abre con doble clic, sin servidor.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = resolve(dirname(fileURLToPath(import.meta.url)), '../dist')
const read = (p) => readFileSync(join(dist, p), 'utf8')
const data = (p, mime) => `data:${mime};base64,${readFileSync(join(dist, p)).toString('base64')}`

let html = read('index.html')
html = html
  .replace(/<link rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/g, (_, p) => {
    const css = read(p).replace(/url\((["']?)(?:\.\/)?([^)"']+\.woff2)\1\)/g, (_, __, f) => `url(${data(join(dirname(p), f), 'font/woff2')})`)
    return `<style>${css}</style>`
  })
  .replace(/<script type="module"[^>]*src="\.\/([^"]+)"[^>]*><\/script>/g, (_, p) => `<script type="module">${read(p).replace(/<\/script/g, '<\\/script')}</script>`)
  .replace(/<link rel="(?:manifest|apple-touch-icon|modulepreload)"[^>]*>\s*/g, '')
  .replace(/href="\.\/favicon\.svg"/, `href="${data('favicon.svg', 'image/svg+xml')}"`)
if (/(?:src|href)="\.\//.test(html)) throw new Error('Quedaron archivos sin incluir')
writeFileSync(join(dist, 'baldosa.html'), html)
console.log(`dist/baldosa.html · ${(html.length / 1024).toFixed(0)} KB`)
