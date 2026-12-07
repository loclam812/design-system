import { Button, Tooltip, TooltipContent, TooltipTrigger } from 'design-system'
import { Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'

export type CodeLang = 'tsx' | 'css' | 'bash'

const lightTheme = 'github-light-high-contrast'
const darkTheme = 'github-dark-high-contrast'

let highlighterPromise: Promise<(code: string, lang: CodeLang) => string> | undefined

function loadHighlighter() {
  highlighterPromise ??= (async (): Promise<(code: string, lang: CodeLang) => string> => {
    const [{ createHighlighterCore }, { createJavaScriptRegexEngine }, tsx, css, bash, light, dark] = await Promise.all([
      import('shiki/core'),
      import('shiki/engine/javascript'),
      import('shiki/langs/tsx.mjs'),
      import('shiki/langs/css.mjs'),
      import('shiki/langs/bash.mjs'),
      import('shiki/themes/github-light-high-contrast.mjs'),
      import('shiki/themes/github-dark-high-contrast.mjs'),
    ])
    const highlighter = await createHighlighterCore({
      themes: [light.default, dark.default],
      langs: [tsx.default, css.default, bash.default],
      engine: createJavaScriptRegexEngine(),
    })
    return (code: string, lang: CodeLang) =>
      highlighter.codeToHtml(code, { lang, themes: { light: lightTheme, dark: darkTheme }, defaultColor: false })
  })().catch((error) => {
    highlighterPromise = undefined
    throw error
  })
  return highlighterPromise
}

export function CodeBlock({ code, lang }: { code: string; lang: CodeLang }) {
  const [html, setHtml] = useState<string>()
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')

  useEffect(() => {
    let active = true
    loadHighlighter()
      .then((highlight) => active && setHtml(highlight(code, lang)))
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [code, lang])

  useEffect(() => {
    if (copyState === 'idle') return
    const timer = setTimeout(() => setCopyState('idle'), 2000)
    return () => clearTimeout(timer)
  }, [copyState])

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
  }

  return (
    <div dir="ltr" className="code-block relative rounded-lg border border-border bg-surface-2 pr-12">
      {html ? (
        <div
          tabIndex={0}
          role="region"
          aria-label="Code"
          className="overflow-x-auto py-4 pl-4 font-mono text-[13px] leading-6 [&_pre]:m-0 [&_pre]:bg-transparent"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <pre tabIndex={0} aria-label="Code" className="overflow-x-auto py-4 pl-4 font-mono text-[13px] leading-6 text-fg">
          <code>{code}</code>
        </pre>
      )}
      <span role="status" className={copyState === 'failed' ? 'absolute right-12 top-[17px] text-small text-danger-soft-fg' : 'sr-only'}>
        {copyState === 'copied' ? 'Copied' : copyState === 'failed' ? 'Copy failed' : ''}
      </span>
      <div className="absolute right-2 top-[13px]">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="sm" iconOnly aria-label="Copy code" disabled={!code} onClick={copy}>
              {copyState === 'copied' ? <Check /> : <Copy />}
            </Button>
          </TooltipTrigger>
          <TooltipContent>Copy code</TooltipContent>
        </Tooltip>
      </div>
    </div>
  )
}
