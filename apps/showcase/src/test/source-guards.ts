const libraryImports = ['design-system', 'lucide-react', 'react']

interface Options {
  allowRelativeImports?: boolean
}

export function violations(source: string, { allowRelativeImports = false }: Options = {}) {
  const found: string[] = []
  const specifiers = [...source.matchAll(/(?:from\s*|import\s*\(?\s*)['"]([^'"]+)['"]/g)].map((m) => m[1]!)
  for (const specifier of specifiers) {
    const allowed = libraryImports.includes(specifier) || (allowRelativeImports && /^(\.\/|\.\.\/_shared\/)(?!.*\.\.)/.test(specifier))
    if (!allowed) found.push(`import ${specifier}`)
  }
  if (/<(button|input|select|textarea|table|label|dl)[\s/>]/.test(source)) found.push('raw element')
  if (/-\[/.test(source) || /(^|[\s"'`])\[[a-z-]+:/.test(source)) found.push('arbitrary value')
  if (/\bstyle=/.test(source)) found.push('style prop')
  const withoutAnchors = source.replace(/href=(["'])#[^"']*\1/g, '')
  if (/#[0-9a-fA-F]{3,8}\b/.test(withoutAnchors)) found.push('hex colour')
  if (/\b(rgb|hsl|oklch)a?\(/.test(source)) found.push('colour function')
  return found
}

export const badSnippets: [snippet: string, expected: string][] = [
  ["import x from 'lodash'", 'import lodash'],
  ['import x from "lodash"', 'import lodash'],
  ["import 'lodash/side-effect'", 'import lodash/side-effect'],
  ["const m = import('lodash')", 'import lodash'],
  ["import x from '../../packages/design-system/src/index'", 'import ../../packages/design-system/src/index'],
  ["import x from '../../pages/neighbor-nav'", 'import ../../pages/neighbor-nav'],
  ["import x from './../../packages/design-system/src/index'", 'import ./../../packages/design-system/src/index'],
  ["import x from '../_shared/../../pages/x'", 'import ../_shared/../../pages/x'],
  ['<input/>', 'raw element'],
  ['<dl><dt>Born</dt></dl>', 'raw element'],
  ['<div className="[width:3px]" />', 'arbitrary value'],
  ['<table>', 'raw element'],
  ['<label className="flex"><Switch /></label>', 'raw element'],
  ['<div className="w-[3px]" />', 'arbitrary value'],
  ["<div className='w-[3px]' />", 'arbitrary value'],
  ['<div className={`w-[3px]`} />', 'arbitrary value'],
  ["<div className={cn('w-[3px]')} />", 'arbitrary value'],
  ['<div className="data-[state=inactive]:hidden" />', 'arbitrary value'],
  ['<div style={{ width: 3 }} />', 'style prop'],
  ['const c = "#fff"', 'hex colour'],
  ['const c = "#11223344"', 'hex colour'],
  ['const c = "rgb(0 0 0)"', 'colour function'],
  ['const c = "oklch(0.5 0 0)"', 'colour function'],
]
