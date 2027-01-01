import { Alert, AlertDescription, AlertTitle } from 'baseplate-ui'
import type { ReactNode } from 'react'
import { CodeBlock, type CodeLang } from '../code/code-block'
import { PageHeading } from './page-heading'

const steps: { title: string; body: ReactNode; code: string; lang: CodeLang }[] = [
  {
    title: 'Install the package',
    body: 'React 19 and Tailwind CSS v4 are peer dependencies.',
    lang: 'bash',
    code: 'npm install baseplate-ui',
  },
  {
    title: 'Import the theme',
    body: 'One import brings the tokens and tells Tailwind to scan the built library for class names.',
    lang: 'css',
    code: `@import "tailwindcss";
@import "baseplate-ui/theme.css";`,
  },
  {
    title: 'Render the providers once',
    body: 'Tooltips need one provider and toasts need one Toaster, both near the root of the app.',
    lang: 'tsx',
    code: `import { Button, Toaster, TooltipProvider, toast } from 'baseplate-ui'

export function App() {
  return (
    <TooltipProvider>
      <Button onClick={() => toast.success('Saved')}>Save</Button>
      <Toaster />
    </TooltipProvider>
  )
}`,
  },
  {
    title: 'Set your brand',
    body: 'A product sets only the brand inputs. Hue and chroma re-derive every surface, border and state; radius and control height change the density.',
    lang: 'css',
    code: `:root {
  --brand-h: 195;
  --brand-c: 0.1;
  --radius: 6px;
  --control-h: 32px;
}`,
  },
  {
    title: 'Switch the colour mode',
    body: 'The theme follows the system by default. Set data-mode on the html element to force light or dark; an app with only light screens must set light, or the components turn dark on its light pages. Portalled content (dialogs, popovers, toasts) follows because the attribute sits on the root.',
    lang: 'tsx',
    code: `document.documentElement.dataset.mode = 'dark' // or 'light'; remove it to follow the system`,
  },
  {
    title: 'Point your AI agent at AGENTS.md',
    body: 'The package ships AGENTS.md, a short guide with the golden rules, tokens, layout picker and component list. Each layout and each component has a file of its own, which an agent reads only when it needs it. Each tool needs one line; in a monorepo the path is relative to the file that holds it.',
    lang: 'bash',
    code: `# Claude Code: CLAUDE.md
@node_modules/baseplate-ui/AGENTS.md

# Codex: AGENTS.md in your project
Before building or changing UI, read node_modules/baseplate-ui/AGENTS.md and follow it.

# Cursor: .cursor/rules/baseplate-ui.mdc
---
alwaysApply: true
---
@node_modules/baseplate-ui/AGENTS.md`,
  },
  {
    title: 'Turn on the lint',
    body: 'The lint catches raw elements and hand-made buttons, arbitrary values, palette or raw CSS colours, direct primitive imports and className or style that restyles a component, and names the fix. Agents read its output and correct themselves. Use oxlint with TypeScript 7.',
    lang: 'tsx',
    code: `// ESLint: eslint.config.js
import baseplate from 'baseplate-ui/eslint'

export default [baseplate.configs.recommended]

// oxlint: .oxlintrc.json
// { "jsPlugins": ["baseplate-ui/eslint"], "rules": { "baseplate-ui/no-raw-element": "error", ... } }`,
  },
]

export function GetStartedPage() {
  return (
    <div className="grid gap-12">
      <PageHeading title="Get started">Install the package, import the theme and render your first component.</PageHeading>

      <ol className="grid list-none gap-10 p-0">
        {steps.map((step, index) => (
          <li key={step.title} className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-10">
            <div className="grid content-start gap-2">
              <span className="font-display text-small font-semibold text-primary">Step {index + 1}</span>
              <h2 className="font-display text-[20px] font-semibold tracking-tight">{step.title}</h2>
              <p className="text-body text-fg-muted">{step.body}</p>
            </div>
            <div className="min-w-0">
              <CodeBlock code={step.code} lang={step.lang} />
            </div>
          </li>
        ))}
      </ol>

      <Alert variant="info">
        <AlertTitle>Using Next.js</AlertTitle>
        <AlertDescription>
          Modules that need the client start with "use client", so components work in the App Router without wrappers, and helpers
          such as cn and buttonVariants also run in Server Components. Import the theme
          from your root layout CSS file and render the providers in a client component.
        </AlertDescription>
      </Alert>
    </div>
  )
}
