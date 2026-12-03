// 生成麻将牌面（public/tiles/*.svg），中式配色：
//  - 万子、红中：沿用 FluffyStuff/riichi-mahjong-tiles 的字形（CC0，原件在 scripts/tiles-src/），数字改成宝蓝色；
//  - 筒子、条子：这里用几何图形重新画（三色圈筒、绿竹条、一条画雀）；
//  - 每张数牌左上角加一个小号的点数角标。
// 用法：npx tsx scripts/gen-tiles.ts
import { readFileSync, writeFileSync } from 'node:fs'

const OUT = 'public/tiles'
const BLUE = '#1d3fb4'
const GREEN = '#1d7a34'
const RED = '#c33a37'
const INDEX = '#bd7a2a'

const svg = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" width="300" height="400">\n${body}\n</svg>\n`

/** 左上角的点数角标 */
const corner = (n: number) =>
  `<text x="20" y="50" font-family="Arial, Helvetica, sans-serif" font-size="44" font-weight="700" fill="${INDEX}">${n}</text>`

// ------------------------------ 万子、红中 ------------------------------

for (let n = 1; n <= 9; n += 1) {
  let text = readFileSync(`scripts/tiles-src/m${n}.svg`, 'utf8')
  // 原图的数字是黑色：换成宝蓝；"萬"保持红色
  text = text.replace(/fill:#000000/g, `fill:${BLUE}`).replace(/stroke:#000000/g, `stroke:${BLUE}`)
  text = text.replace(/<\/svg>\s*$/, `${corner(n)}\n</svg>\n`)
  writeFileSync(`${OUT}/m${n}.svg`, text)
}
writeFileSync(`${OUT}/zhong.svg`, readFileSync('scripts/tiles-src/zhong.svg', 'utf8').replace(/#b93c3c/gi, RED))

// ------------------------------ 筒子 ------------------------------

/** 一枚筒：外圈、内圈、圆心，像"◎" */
function pip(x: number, y: number, size: number, color: string): string {
  const r = size * 1.1
  return [
    `<circle cx="${x}" cy="${y}" r="${r * 0.88}" fill="#fff" stroke="${color}" stroke-width="${r * 0.22}"/>`,
    `<circle cx="${x}" cy="${y}" r="${r * 0.5}" fill="none" stroke="${color}" stroke-width="${r * 0.16}"/>`,
    `<circle cx="${x}" cy="${y}" r="${r * 0.2}" fill="${color}"/>`,
  ].join('')
}

const B = BLUE
const G = GREEN
const R = RED
const PIN: [number, number, number, string][][] = [
  [],
  [],
  [[150, 120, 50, B], [150, 290, 50, G]],
  [[86, 98, 42, B], [150, 205, 42, R], [214, 312, 42, G]],
  [[96, 128, 46, B], [204, 128, 46, G], [96, 286, 46, G], [204, 286, 46, B]],
  [[88, 104, 41, B], [212, 104, 41, G], [150, 205, 41, R], [88, 306, 41, G], [212, 306, 41, B]],
  [[96, 90, 40, G], [204, 90, 40, G], [96, 218, 40, R], [204, 218, 40, R], [96, 322, 40, R], [204, 322, 40, R]],
  [[70, 74, 33, G], [150, 104, 33, G], [230, 134, 33, G], [100, 232, 38, R], [200, 232, 38, R], [100, 326, 38, R], [200, 326, 38, R]],
  [[102, 72, 37, B], [198, 72, 37, B], [102, 159, 37, B], [198, 159, 37, B], [102, 246, 37, B], [198, 246, 37, B], [102, 333, 37, B], [198, 333, 37, B]],
  [65, 150, 235].flatMap((x) => [[x, 92, 36, B], [x, 205, 36, R], [x, 318, 36, G]] as [number, number, number, string][]),
]

/** 一筒：大圆盘，外蓝、中绿（一圈珠子）、内红 */
function pinOne(): string {
  const beads = Array.from({ length: 24 }, (_, index) => {
    const angle = (index / 24) * Math.PI * 2
    return `<circle cx="${(150 + Math.cos(angle) * 72).toFixed(1)}" cy="${(205 + Math.sin(angle) * 72).toFixed(1)}" r="9" fill="${GREEN}"/>`
  }).join('')
  return [
    `<circle cx="150" cy="205" r="112" fill="#fff" stroke="${BLUE}" stroke-width="18"/>`,
    `<circle cx="150" cy="205" r="92" fill="none" stroke="${BLUE}" stroke-width="5"/>`,
    beads,
    `<circle cx="150" cy="205" r="50" fill="#fff" stroke="${RED}" stroke-width="12"/>`,
    `<circle cx="150" cy="205" r="28" fill="none" stroke="${RED}" stroke-width="6"/>`,
    `<circle cx="150" cy="205" r="10" fill="${RED}"/>`,
  ].join('')
}

for (let n = 1; n <= 9; n += 1) {
  const body = n === 1 ? pinOne() : PIN[n].map(([x, y, r, c]) => pip(x, y, r, c)).join('')
  writeFileSync(`${OUT}/p${n}.svg`, svg(`${body}\n${corner(n)}`))
}

// ------------------------------ 条子 ------------------------------

/** 一根竹条：两节，竹节处收腰，中间一道白线 */
function stick(x: number, y: number, length: number, color: string, angle = 0): string {
  const w = 32
  const half = length / 2
  const seg = (top: number, bottom: number) => {
    const knob = w * 0.62
    return [
      `<rect x="${-w / 2}" y="${top}" width="${w}" height="${bottom - top}" rx="${w / 2}" fill="${color}"/>`,
      `<ellipse cx="0" cy="${top + knob * 0.7}" rx="${knob}" ry="${knob * 0.72}" fill="${color}"/>`,
      `<ellipse cx="0" cy="${bottom - knob * 0.7}" rx="${knob}" ry="${knob * 0.72}" fill="${color}"/>`,
      `<line x1="0" y1="${top + knob * 1.3}" x2="0" y2="${bottom - knob * 1.3}" stroke="#fff" stroke-width="${w * 0.2}" stroke-linecap="round"/>`,
    ].join('')
  }
  return `<g transform="translate(${x} ${y}) rotate(${angle})">${seg(-half, -3)}${seg(3, half)}</g>`
}

const SOU: string[][] = [
  [],
  [],
  [stick(150, 118, 130, G), stick(150, 292, 130, G)],
  [stick(150, 118, 120, G), stick(92, 292, 120, G), stick(208, 292, 120, G)],
  [stick(98, 118, 122, G), stick(202, 118, 122, G), stick(98, 292, 122, G), stick(202, 292, 122, G)],
  [stick(78, 118, 122, G), stick(222, 118, 122, G), stick(150, 205, 122, R), stick(78, 292, 122, G), stick(222, 292, 122, G)],
  [75, 150, 225].flatMap((x) => [stick(x, 118, 122, G), stick(x, 292, 122, G)]),
  [stick(150, 84, 96, R), ...[75, 150, 225].flatMap((x, i) => [stick(x, 202, 100, i === 1 ? B : G), stick(x, 318, 100, i === 1 ? B : G)])],
  [
    stick(68, 118, 120, G), stick(232, 118, 120, G), stick(118, 118, 124, G, -28), stick(182, 118, 124, G, 28),
    stick(68, 292, 120, G), stick(232, 292, 120, G), stick(118, 292, 124, G, 28), stick(182, 292, 124, G, -28),
  ],
  [75, 150, 225].flatMap((x, i) => [85, 205, 325].map((y) => stick(x, y, 100, i === 1 ? R : G))),
]

/** 一条：画一只站在竹枝上的雀，蓝身、绿翅、红冠红尾 */
function souOne(): string {
  return [
    // 竹枝
    `<path d="M40 330 C110 318 190 318 262 300" fill="none" stroke="${GREEN}" stroke-width="14" stroke-linecap="round"/>`,
    `<path d="M200 312 l26 -30 M118 320 l-20 -26" stroke="${GREEN}" stroke-width="9" stroke-linecap="round"/>`,
    `<ellipse cx="236" cy="272" rx="18" ry="8" fill="${GREEN}" transform="rotate(-40 236 272)"/>`,
    `<ellipse cx="90" cy="286" rx="16" ry="7" fill="${GREEN}" transform="rotate(40 90 286)"/>`,
    // 尾羽：红、绿、蓝三根
    `<path d="M178 232 C214 262 236 300 246 352 C224 318 200 290 166 262 Z" fill="${RED}"/>`,
    `<path d="M168 240 C188 284 196 320 190 368 C176 330 164 296 152 262 Z" fill="${GREEN}"/>`,
    `<path d="M158 244 C160 290 150 324 130 360 C134 322 136 292 140 258 Z" fill="${BLUE}"/>`,
    // 身体
    `<path d="M96 168 C102 118 152 104 184 132 C210 156 206 214 180 244 C156 270 114 266 100 236 C88 212 92 190 96 168 Z" fill="${BLUE}"/>`,
    // 胸腹的白羽纹
    `<path d="M112 196 C122 226 146 246 172 238" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
    `<path d="M110 216 C122 240 144 254 164 252" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
    // 翅膀
    `<path d="M140 150 C178 146 206 172 204 214 C190 196 166 188 138 192 C146 178 146 164 140 150 Z" fill="${GREEN}"/>`,
    `<path d="M152 168 C170 170 184 180 192 196 M148 180 C164 182 176 190 184 202" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
    // 头、冠、喙、眼
    `<circle cx="104" cy="132" r="34" fill="${BLUE}"/>`,
    `<path d="M92 102 C88 76 100 62 114 58 C110 74 118 84 122 100 Z" fill="${RED}"/>`,
    `<path d="M108 100 C112 80 128 70 144 72 C134 82 132 94 126 106 Z" fill="${RED}"/>`,
    `<path d="M72 124 L38 136 L72 144 Z" fill="#e39a2a"/>`,
    `<circle cx="96" cy="124" r="10" fill="#fff"/>`,
    `<circle cx="94" cy="124" r="5" fill="#111"/>`,
    // 爪
    `<path d="M136 262 l-4 50 M160 262 l6 48" stroke="#9a5a22" stroke-width="6" stroke-linecap="round"/>`,
  ].join('')
}

for (let n = 1; n <= 9; n += 1) {
  const body = n === 1 ? souOne() : SOU[n].join('')
  writeFileSync(`${OUT}/s${n}.svg`, svg(`${body}\n${corner(n)}`))
}

console.log('已生成 27 张数牌 + 红中')
