// WCAG 2.x contrast audit of the baseplate-ui tokens, per tenant and color mode.
// Resolves var()/calc() for each tenant's brand inputs and converts oklch -> sRGB (clipped to gamut;
// browsers gamut-map, which can differ slightly for vivid colors).
// CLI: node scripts/contrast.mjs src/styles/theme.css
import { readFileSync, realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const block = (css, re) => {
  const m = css.match(re)
  if (!m) throw new Error(`block not found: ${re}`)
  return Object.fromEntries([...m[1].matchAll(/--([\w-]+):\s*([^;]+);/g)].map((x) => [x[1], x[2].trim()]))
}

const TENANTS = {
  default: { 'brand-h': '275', 'brand-c': '0.19' },
  clinic: { 'brand-h': '195', 'brand-c': '0.1' },
  warm: { 'brand-h': '45', 'brand-c': '0.16' },
}

function resolve(value, vars) {
  let v = value
  for (let i = 0; i < 5; i++) v = v.replace(/var\(--([\w-]+)\)/g, (_, n) => vars[n])
  return v.replace(/calc\(([^()]+)\)/g, (_, e) => String(Function(`return (${e})`)()))
}

function oklchToSrgb(l, c, h) {
  const hr = (h * Math.PI) / 180
  const a = c * Math.cos(hr), b = c * Math.sin(hr)
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b
  const s_ = l - 0.0894841775 * a - 1.291485548 * b
  const L = l_ ** 3, M = m_ ** 3, S = s_ ** 3
  const lin = [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ]
  return lin.map((x) => Math.min(1, Math.max(0, x)))
}

function color(name, vars) {
  const v = resolve(vars[name], vars)
  const m = v.match(/oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*([\d.]+))?\s*\)/)
  if (!m) throw new Error(`cannot parse ${name}: ${v}`)
  return { lin: oklchToSrgb(+m[1], +m[2], +m[3]), alpha: m[4] ? +m[4] : 1 }
}

const lum = (lin) => 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]
const toGamma = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)
const toLin = (x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
function over(fg, bg) {
  if (fg.alpha === 1) return fg.lin
  return fg.lin.map((x, i) => toLin(toGamma(x) * fg.alpha + toGamma(bg.lin[i]) * (1 - fg.alpha)))
}
function ratio(fgName, bgName, vars) {
  const bg = color(bgName, vars)
  const a = lum(over(color(fgName, vars), bg)), b = lum(bg.lin)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

// [foreground, background, minimum, where it is used]
const PAIRS = [
  ['fg', 'bg', 4.5, 'body text on page'],
  ['fg', 'surface', 4.5, 'text in inputs and cards'],
  ['fg-muted', 'bg', 4.5, 'help text, captions on page'],
  ['fg-muted', 'surface', 4.5, 'placeholder, help text in cards'],
  ['fg-muted', 'surface-2', 4.5, 'muted text on secondary surfaces'],
  ['primary-fg', 'primary', 4.5, 'primary button label'],
  ['primary-fg', 'primary-hover', 4.5, 'primary button label, hover'],
  ['primary-fg', 'primary-hi', 4.5, 'primary button label on the gradient top (signature)'],
  ['primary-fg', 'primary-press', 4.5, 'primary button label on the hover gradient bottom (signature)'],
  ['primary', 'surface', 4.5, 'links, selected text'],
  ['primary-soft-fg', 'primary-soft', 4.5, 'selected row, info badge'],
  ['danger-fg', 'danger', 4.5, 'danger button label'],
  ['danger-soft-fg', 'bg', 4.5, 'field error message on page'],
  ['danger-soft-fg', 'surface', 4.5, 'field error message in card'],
  ['danger-soft-fg', 'danger-soft', 4.5, 'danger alert and badge'],
  ['success-soft-fg', 'success-soft', 4.5, 'success alert and badge'],
  ['warning-soft-fg', 'warning-soft', 4.5, 'warning alert and badge'],
  ['border-strong', 'surface', 3, 'input and checkbox border (non-text)'],
  ['border-strong', 'bg', 3, 'input border on page (non-text)'],
  ['primary', 'surface', 3, 'checked checkbox, focus border (non-text)'],
  ['danger', 'surface', 3, 'invalid border (non-text)'],
  ['ring', 'surface', 3, 'focus ring glow (non-text)'],
  ['fg-muted', 'surface-3', 3, 'switch thumb on off-track (non-text)'],
  ['fg', 'heat-1', 4.5, 'value printed on heat step 1'],
  ['fg', 'heat-2', 4.5, 'value printed on heat step 2'],
  ['heat-3-fg', 'heat-3', 4.5, 'value printed on heat step 3'],
  ['primary-fg', 'heat-4', 4.5, 'value printed on heat step 4'],
  ['primary-fg', 'heat-5', 4.5, 'value printed on heat step 5'],
  ['heat-5', 'surface', 3, 'darkest heat step against the card (non-text)'],
]

/** Checks every pair for every tenant and mode in the given theme.css text. */
export function auditTheme(css) {
  const light = block(css, /^:root \{([\s\S]*?)\n\}/m)
  const dark = { ...light, ...block(css, /:root\[data-mode="dark"\] \{([\s\S]*?)\n\}/) }
  const rows = []
  for (const [tenant, brand] of Object.entries(TENANTS)) {
    for (const [mode, base] of Object.entries({ light, dark })) {
      const vars = { ...base, ...brand }
      for (const [fg, bg, min, use] of PAIRS) {
        const r = ratio(fg, bg, vars)
        rows.push({ tenant, mode, pair: `${fg} / ${bg}`, ratio: Math.round(r * 100) / 100, min, pass: r >= min, use })
      }
    }
  }
  return rows
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const rows = auditTheme(readFileSync(process.argv[2], 'utf8'))
  const fails = rows.filter((r) => !r.pass)
  console.log(`checked ${rows.length} pairs, ${fails.length} below the minimum`)
  for (const r of fails) console.log(`FAIL ${r.tenant.padEnd(7)} ${r.mode.padEnd(5)} ${r.pair.padEnd(32)} ${r.ratio.toFixed(2).padStart(5)} < ${r.min}  (${r.use})`)
  for (const r of rows.filter((r) => r.pass && r.ratio < r.min + 0.5)) console.log(`TIGHT ${r.tenant.padEnd(7)} ${r.mode.padEnd(5)} ${r.pair.padEnd(32)} ${r.ratio.toFixed(2).padStart(5)} (min ${r.min})`)
  if (fails.length) process.exitCode = 1
}
