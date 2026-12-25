import sharp from 'sharp'
const { exp, sin, cos, PI } = Math
const svg = (w, h, content) =>
  Buffer.from(`<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`)
let field = ''
for (let j = 0; j < 76; j++) {
  let d = ''
  for (let i = 0; i <= 200; i++) {
    const x = i * 4,
      z = j / 75
    const hill = (cx, r) => exp(-(((x - cx) / r) ** 2))
    const y =
      162 +
      z * 195 -
      148 * hill(498 - 135 * z, 115) * exp(-((z - 0.32) ** 2) * 8) -
      92 * hill(760 - 135 * z, 138) -
      47 * hill(231 + z * 50, 100) * cos(z * 4) +
      16 * sin(x / 58 + z * 6)
    d += (i ? 'L' : 'M') + x + ' ' + y.toFixed(1)
  }
  field += `<path d="${d}V410H0Z" fill="white" stroke="#314fa1" stroke-width="1.15"/>`
}
for (const [x, y] of [
  [460, 56],
  [687, 131],
  [244, 150],
]) {
  field += `<path d="M${x} ${y}v-40" stroke="#3055bf" stroke-dasharray="3 4"/><circle cx="${x}" cy="${y}" r="11" fill="#426bf4" opacity=".18"/><circle cx="${x}" cy="${y}" r="5" fill="#174df4" stroke="white" stroke-width="2"/>`
}
await sharp(svg(800, 400, field), { density: 180 })
  .resize(1600)
  .webp({ lossless: true })
  .toFile('public/terrain.webp')
for (let n = 0; n < 4; n++) {
  const bg = ['#202127', '#243fa6', '#14463e', '#833a22'][n],
    ink = ['#e6e8ed', '#c0dcff', '#acf8cd', '#ffd9b7'][n]
  let body = `<rect width="320" height="240" fill="${bg}"/>`
  for (let i = 0; i < 40; i++) {
    let t = i / 39,
      d = ''
    for (let j = 0; j <= 160; j++) {
      const a = (j / 160) * PI * 2
      let x = 0,
        y = 0
      if (n === 0) {
        x = 160 + (93 - 22 * t) * cos(a + t * 2)
        y = 119 + (93 - 22 * t) * sin(a + t * 2) * 0.36 + (t - 0.5) * 118
      }
      if (n === 1) {
        x = 160 + 96 * cos(a) * cos(t * PI)
        y = 120 + 96 * sin(a)
      }
      if (n === 2) {
        x = 45 + j * 1.5 - 40 * t
        y = 62 + 122 * t + 33 * sin(j / 26 + t * 4)
      }
      if (n === 3) {
        x = 160 + (80 + 16 * cos(a * 3 + t * 4)) * cos(a) + 25 * cos(t * 6)
        y = 120 + 43 * sin(a) + 46 * sin(t * 6) + 15 * sin(a * 3 + t * 4)
      }
      d += (j ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)
    }
    body += `<path d="${d}" fill="none" transform="rotate(${[-24, -32, -20, 35][n]} 160 120)" stroke="${ink}" stroke-width="1.4"/>`
  }
  await sharp(svg(320, 240, body), { density: 180 })
    .resize(640)
    .webp({ quality: 94 })
    .toFile('public/art' + n + '.webp')
}
await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#ffffff' } })
  .composite([
    { input: await sharp('public/terrain.webp').resize(960).png().toBuffer(), left: 240, top: 140 },
    {
      input: svg(
        1200,
        630,
        '<text font-family="Arial" font-weight="bold" x="68" y="120" font-size="74">Khushnood Ahmad</text><text font-family="Arial" x="72" y="193" font-size="40" fill="#264dc2">Backend Developer</text>',
      ),
    },
  ])
  .png()
  .toFile('public/social.png')
