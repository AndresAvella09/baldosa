// Genera los iconos PNG a partir del mismo dibujo del favicon. Uso: node scripts/icons.mjs (requiere Playwright)
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
const svg = readFileSync(new URL('../public/favicon.svg', import.meta.url), 'utf8')
const b = await chromium.launch()
for (const [name, size, pad] of [['icon-192', 192, 0.14], ['icon-512', 512, 0.14], ['icon-maskable-512', 512, 0.24], ['apple-touch-icon', 180, 0.17]]) {
  const p = await b.newPage({ viewport: { width: size, height: size } })
  await p.setContent(`<body style="margin:0;background:#fbfaf6;display:grid;place-items:center;height:100vh"><div style="width:${size * (1 - 2 * pad)}px">${svg}</div>`)
  await p.screenshot({ path: new URL(`../public/${name}.png`, import.meta.url).pathname })
}
await b.close()
