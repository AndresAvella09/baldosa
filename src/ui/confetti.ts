/** Lluvia breve de baldosas. Se dibuja en un lienzo aparte y se elimina sola. */
export function confetti(n = 90) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const cv = document.createElement('canvas')
  const dpr = Math.min(2, devicePixelRatio || 1)
  const [W, H] = [innerWidth, innerHeight]
  cv.width = W * dpr
  cv.height = H * dpr
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:80'
  cv.setAttribute('aria-hidden', 'true')
  const g = cv.getContext('2d')
  if (!g) return
  document.body.append(cv)
  const css = getComputedStyle(document.documentElement)
  const cols = ['--a', '--b', '--ab'].map((v) => css.getPropertyValue(v).trim())
  const ps = Array.from({ length: n }, (_, i) => {
    const side = i % 2 ? 1 : -1
    return { x: W / 2 + side * Math.random() * 60, y: H * 0.62, vx: side * (2 + Math.random() * 9), vy: -9 - Math.random() * 11, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.35, s: 9 + Math.random() * 13, c: cols[i % 3] }
  })
  let last = performance.now()
  const t0 = last
  const frame = (now: number) => {
    const k = Math.min(2.5, (now - last) / 16.7)
    last = now
    const age = (now - t0) / 1900
    if (age >= 1) return cv.remove()
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, W, H)
    g.globalAlpha = age > 0.7 ? (1 - age) / 0.3 : 1
    for (const p of ps) {
      p.vy += 0.42 * k
      p.vx *= 0.985 ** k
      p.x += p.vx * k
      p.y += p.vy * k
      p.r += p.vr * k
      g.save()
      g.translate(p.x, p.y)
      g.rotate(p.r)
      g.fillStyle = p.c
      g.beginPath()
      g.roundRect(-p.s / 2, -p.s / 2, p.s, p.s, 3)
      g.fill()
      g.restore()
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
