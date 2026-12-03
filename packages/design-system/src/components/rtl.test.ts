import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const root = join(import.meta.dirname)
const lib = join(root, '..', 'lib')

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? sources(join(dir, entry.name)) : /\.tsx?$/.test(entry.name) && !entry.name.includes('.test.') ? [join(dir, entry.name)] : [],
  )
}

// A physical inline class, with any variant prefix ("hover:", "@max-[480px]:", "before:") and an optional minus.
const physical =
  /(?<=^|[\s'"`:(!])-?(?:(?:ml|mr|pl|pr|left|right|scroll-ml|scroll-mr|scroll-pl|scroll-pr)-[^\s'"`]+|text-(?:left|right)|float-(?:left|right)|clear-(?:left|right)|origin-(?:left|right|top-left|top-right|bottom-left|bottom-right)|(?:rounded|border)-(?:l|r|tl|tr|bl|br)(?:-[^\s'"`]+)?)(?=$|[\s'"`)])/g

const physicalArbitrary = /\[(?:margin|padding|border|inset)-(?:left|right)[:-][^\]]*\]/g

// A physical property in a style object, such as `{ left: x }` or `marginRight: 4`.
const physicalStyle = /\b(?:left|right|(?:margin|padding)(?:Left|Right)|border(?:Left|Right|(?:Top|Bottom)(?:Left|Right)Radius))\s*:|translate\(\$\{/g

// Sheet's `side` prop names a physical edge and its slide animation runs from that edge.
// SegmentedControl's thumb is moved by offsetLeft, which is measured from the left edge in both directions.
// BarChart places bars with `left` from a left-to-right plot, so their rounding stays physical too.
// `left-1/2` is allowed only when the same line carries `-translate-x-1/2`, which centres an element in both directions.
const allowed = new Set([
  'sheet/sheet.tsx: left-0',
  'sheet/sheet.tsx: right-0',
  'sheet/sheet.tsx: border-l',
  'sheet/sheet.tsx: border-r',
  'segmented-control/segmented-control.tsx: left-0',
  'segmented-control/segmented-control.tsx: translate(${',
  'chart/chart.tsx: left:',
  'chart/chart.tsx: rounded-l-sm',
  'chart/chart.tsx: rounded-r-sm',
])

function physicalClasses(file: string) {
  return readFileSync(file, 'utf8')
    .split('\n')
    .filter((line) => !/^\s*(\*|\/\/|\/\*)/.test(line))
    .flatMap((line) => {
      const centred = line.includes('-translate-x-1/2')
      const styled = line.includes('style') ? [...line.matchAll(physicalStyle)] : []
      return [...line.matchAll(physical), ...line.matchAll(physicalArbitrary), ...styled]
        .map((match) => `${relative(root, file)}: ${match[0]}`)
        .filter((hit) => !(centred && hit.endsWith(': left-1/2')))
    })
    .filter((hit) => !allowed.has(hit))
}

describe('right-to-left layout', () => {
  it('reads every component source', () => {
    expect(sources(root).length).toBeGreaterThan(50)
  })

  it('uses logical inline classes (ms, pe, start, text-end…), so layouts mirror under dir="rtl"', () => {
    expect([...sources(root), ...sources(lib)].flatMap(physicalClasses)).toEqual([])
  })
})
