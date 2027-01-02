import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const root = join(import.meta.dirname)

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? sources(join(dir, entry.name)) : /\.tsx?$/.test(entry.name) && !entry.name.includes('.test.') ? [join(dir, entry.name)] : [],
  )
}

const patterns: Record<string, RegExp> = {
  defaultParameter: /(?<=[{,(]\s*(?:'[\w-]+': )?)\w+ = (?:'[A-Z][^'\n]*'|"[A-Z][^"\n]*")(?=\s*[,}])/g,
  doubleQuotedAttribute: /\b(?:aria-label|title|description|placeholder|label)="[A-Z][^"]*"/g,
  templateAttribute: /\b(?:aria-label|title|description|placeholder|label)=\{`[A-Z][^`]*`\}/g,
  singleQuotedAttribute: /\b(?:aria-label|title|description|placeholder|label)=(?:'|\{['"])[A-Za-z]/g,
  lowercaseAttribute: /\b(?:aria-label|title|description|placeholder|label)="[a-z][^"]*"/g,
  jsxText: />[ \t]*[A-Z][A-Za-z'’][^<>{}\n]*<\//g,
  objectLabelTemplate: /\blabel: `[A-Z][^`]*`/g,
  objectLabelQuote: /\blabel: ['"][A-Z]/g,
  questionBranch: /(?<!\?)\?\s*'[A-Z][a-z][^']*'/g,
  elseBranch: /(?<![?:]):\s*['"][A-Z][a-z][^'"]*['"]/g,
  doubleQuotedBranch: /(?<!\?)\?\s*"[A-Z][a-z][^"]*"/g,
  textBeforeExpression: />[ \t]*[A-Za-z"][^<>{}\n]*\{[^<>\n]*<\//g,
  textAfterExpression: />[ \t]*\{[^{}\n]*\}[ \t]*[A-Za-z][^<>{}\n]*<\//g,
  symbolBeforeExpression: />[ \t]*[^\s<>{}]*\{[^<>\n]*\}[ \t]*[A-Za-z][^<>{}\n]*<\//g,
  lowercaseText: />[ \t]*[,;:]?[ \t]*[a-z][a-z' ]*<\//g,
  ownLineText: />\s*\n\s*[A-Za-z][^<>{}\n]*\n\s*<\//g,
  srOnlyWord: /sr-only[^>\n]*>[^<\n]*(?<=[^?][?:]\s*)['"][a-z]{3,}['"]/g,
  joinedWords: /\.join\('[^',]*[a-z]{2,}[^',]*'\)/g,
  branchInTemplate: /\$\{[^}\n]*\?\s*'[a-z][a-z ]*'/g,
  reason: /\breason: ['`][^'`\n]*['`]/g,
}

const templateLiteral = /`(?:[^`\\]|\\.)*`/g
const placeholder = /\$\{(?:[^{}]|\{[^{}]*\})*\}/g

const defaultBlocks = /^const default[\s\S]*?(?:\n\n|(?![\s\S]))/gm

function templateWords(outsideDefaults: string) {
  return [...outsideDefaults.matchAll(templateLiteral)].flatMap((match) => {
    const isDefault = /\?\?\s*\(+\(?[^()]*\)?\s*=>$|\?\?$/.test(outsideDefaults.slice(0, match.index).trimEnd())
    const text = match[0].slice(1, -1).replace(placeholder, '\u0001')
    const readsAsText = /\u0001/.test(text) && /\b(?:[A-Za-z]{3,}|[a-z]{2})\b/.test(text) && /\s/.test(text.trim()) && !/[-[\]=()/_<>?]|:\S/.test(text)
    return readsAsText && !isDefault ? [match[0]] : []
  })
}

function fixedWords(file: string) {
  const code = readFileSync(file, 'utf8')
    .split('\n')
    // Comments and ARIA key names (aria-keyshortcuts="Delete") are not words people read.
    .map((line) => (/^\s*(\*|\/\/|\/\*)/.test(line) || line.includes('aria-keyshortcuts') ? '' : line))
    .join('\n')
    .replace(defaultBlocks, '')
  return [...Object.values(patterns).flatMap((pattern) => [...code.matchAll(pattern)].map((match) => match[0].trim())), ...templateWords(code)].map(
    (word) => `${relative(root, file)}: ${word}`,
  )
}

describe('fixed words', () => {
  it('takes every word a component shows or announces from a prop, with English as the default', () => {
    const files = sources(root)
    expect(files.length).toBeGreaterThan(50)
    expect(files.flatMap(fixedWords)).toEqual([])
  })
})
