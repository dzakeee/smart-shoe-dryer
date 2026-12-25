// Generates 192 + 512 PNG app icons with zlib only (no image libraries).
// Output: icons.json -> { "192": "<base64>", "512": "<base64>" }
const fs = require('fs')
const zlib = require('zlib')

let table = null
function crcTable () {
  if (table) return table
  table = new Int32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1
    table[n] = c
  }
  return table
}
function crc32 (buf) {
  const t = crcTable()
  let c = 0xFFFFFFFF
  for (let i = 0; i < buf.length; i++) c = t[(c ^ buf[i]) & 0xFF] ^ (c >>> 8)
  return (c ^ 0xFFFFFFFF) >>> 0
}
function chunk (type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const t = Buffer.from(type, 'ascii')
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0)
  return Buffer.concat([len, t, data, crc])
}
function png (size, pixel) {
  const raw = Buffer.alloc(size * (size * 4 + 1))
  let o = 0
  for (let y = 0; y < size; y++) {
    raw[o++] = 0
    for (let x = 0; x < size; x++) {
      const p = pixel(x, y)
      raw[o++] = p[0]; raw[o++] = p[1]; raw[o++] = p[2]; raw[o++] = p[3]
    }
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8; ihdr[9] = 6
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ])
}

const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v)
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]

function draw (size) {
  const px = 1 / size
  const cov = edge => clamp01(0.5 - edge * size) // 1px anti-aliasing
  const segDist = (x, y, x1, y1, x2, y2) => {
    const dx = x2 - x1, dy = y2 - y1
    const t = clamp01(((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy))
    return Math.hypot(x - (x1 + t * dx), y - (y1 + t * dy))
  }
  const BG = [5, 8, 15]
  const ACCENT = [92, 225, 255]
  const INK = [234, 241, 252]
  const AMBER = [255, 178, 62]

  return (x, y) => {
    const u = x / size, v = y / size
    const dx = u - 0.5, dy = v - 0.5
    // rounded-square background
    const r = 0.215
    const qx = Math.max(Math.abs(dx) - (0.5 - r), 0)
    const qy = Math.max(Math.abs(dy) - (0.5 - r), 0)
    const bgEdge = Math.hypot(qx, qy) - r
    let a = cov(bgEdge)
    if (a <= 0) return [0, 0, 0, 0]

    // base + soft top glow
    const glow = clamp01(1 - Math.hypot(u - 0.5, v - 0.12) / 0.75) ** 2
    let c = mix(BG, ACCENT, 0.16 * glow)

    // gauge arc (gap at the bottom)
    const d = Math.hypot(dx, dy)
    const ringEdge = Math.abs(d - 0.335) - 0.031
    const ang = Math.atan2(dy, dx)
    const inGap = Math.abs(ang - Math.PI / 2) < 0.38
    if (!inGap) {
      const k = cov(ringEdge) * 0.95
      c = mix(c, ACCENT, k)
    }

    // airflow chevron
    const chev = Math.min(
      segDist(u, v, 0.5, 0.665, 0.355, 0.455),
      segDist(u, v, 0.5, 0.665, 0.645, 0.455)
    ) - 0.048
    const ck = cov(chev)
    if (ck > 0) c = mix(c, INK, ck)

    // amber tick at the arc gap
    const dotX = 0.5 + 0.335 * Math.cos(Math.PI / 2 - 0.45)
    const dotY = 0.5 + 0.335 * Math.sin(Math.PI / 2 - 0.45)
    const dk = cov(Math.hypot(u - dotX, v - dotY) - 0.048)
    if (dk > 0) c = mix(c, AMBER, dk)

    return [Math.round(c[0]), Math.round(c[1]), Math.round(c[2]), Math.round(a * 255)]
  }
}

const out = {}
for (const size of [192, 512]) {
  const buf = png(size, draw(size))
  out[String(size)] = buf.toString('base64')
  console.log(size + 'px', buf.length, 'bytes →', out[String(size)].length, 'b64 chars')
}
fs.writeFileSync(path.join(__dirname, 'icons.json'), JSON.stringify(out))
console.log('icons.json written')