// One-off: turns the black backdrop of each hero glass photo transparent, so things can sit behind the glass.
// Usage: node scripts/cutout.mjs   (reads public/img/glass-*.png, writes public/img/glass-*-cut.png)
import fs from 'node:fs'
import { PNG } from 'pngjs'

const T = Number(process.argv[2] || 28) // backdrop = pixels darker than this, connected to the image edge
const dir = new URL('../public/img/', import.meta.url)

for (const f of fs.readdirSync(dir).filter(f => /^glass-[a-z-]+\.png$/.test(f) && !f.endsWith('-cut.png'))) {
  const png = PNG.sync.read(fs.readFileSync(new URL(f, dir)))
  const { width: w, height: h, data } = png
  const lum = i => Math.max(data[i * 4], data[i * 4 + 1], data[i * 4 + 2])
  const bg = new Uint8Array(w * h)
  const stack = []
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x)
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1)
  while (stack.length) {
    const p = stack.pop()
    if (bg[p] || lum(p) >= T) continue
    bg[p] = 1
    const x = p % w, y = (p / w) | 0
    if (x > 0) stack.push(p - 1)
    if (x < w - 1) stack.push(p + 1)
    if (y > 0) stack.push(p - w)
    if (y < h - 1) stack.push(p + w)
  }
  // Soften the cut edge with two box-blur passes over the mask.
  let a = Float32Array.from(bg, b => (b ? 0 : 1))
  for (let pass = 0; pass < 2; pass++) {
    const out = new Float32Array(w * h)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let s = 0, n = 0
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx, yy = y + dy
        if (xx >= 0 && yy >= 0 && xx < w && yy < h) { s += a[yy * w + xx]; n++ }
      }
      out[y * w + x] = s / n
    }
    a = out
  }
  for (let p = 0; p < w * h; p++) data[p * 4 + 3] = Math.round(a[p] * 255)
  const name = f.replace('.png', '-cut.png')
  fs.writeFileSync(new URL(name, dir), PNG.sync.write(png))
  console.log(name, `${(100 * bg.reduce((s, b) => s + b, 0) / (w * h)).toFixed(1)}% removed`)
}
