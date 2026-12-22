import { Alert, AlertDescription, AlertTitle } from 'design-system'
import type { ReactNode } from 'react'
import { CodeBlock, type CodeLang } from '../code/code-block'
import { GITHUB_URL } from '../shell/nav'
import { PageHeading } from './page-heading'

const steps: { title: string; body: ReactNode; code: string; lang: CodeLang }[] = [
  {
    title: 'Install the package',
    body: 'The package is not on npm: the design-system name there belongs to another library. Clone, build and pack this one, then install the file with npm or pnpm. Do not install the folder: that loads a second copy of React and the page stays blank. React 19 and Tailwind CSS v4 are peer dependencies.',
    lang: 'bash',
    code: `# next to your project
git clone ${GITHUB_URL}.git
cd design-system
pnpm install && pnpm build
cd packages/design-system && pnpm pack --out design-system.tgz

# in your project
npm install ../design-system/packages/design-system/design-system.tgz`,
  },
  {
    title: 'Import the theme',
    body: 'One import brings the tokens and tells Tailwind to scan the library bundle for class names.',
    lang: 'css',
    code: `@import "tailwindcss";
@import "design-system/theme.css";`,
  },
  {
    title: 'Render the providers once',
    body: 'Tooltips need one provider and toasts need one Toaster, both near the root of the app.',
    lang: 'tsx',
    code: `import { Button, Toaster, TooltipProvider, toast } from 'design-system'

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
    body: 'The package ships AGENTS.md with the golden rules, tokens, layout picker and component rules, plus one agents/*.md file per page layout. Each tool needs one line; in a monorepo the path is relative to the file that holds it.',
    lang: 'bash',
    code: `# Claude Code: CLAUDE.md
@node_modules/design-system/AGENTS.md

# Codex: AGENTS.md in your project
Before building or changing UI, read node_modules/design-system/AGENTS.md and follow it.

# Cursor: .cursor/rules/design-system.mdc
---
alwaysApply: true
---
@node_modules/design-system/AGENTS.md`,
  },
  {
    title: 'Turn on the lint',
    body: 'The lint catches raw elements, arbitrary values, palette colours, direct primitive imports and className that restyles a component, and names the fix. Agents read its output and correct themselves. Use oxlint with TypeScript 7.',
    lang: 'tsx',
    code: `// ESLint: eslint.config.js
import designSystem from 'design-system/eslint'

export default [designSystem.configs.recommended]

// oxlint: .oxlintrc.json
// { "jsPlugins": ["design-system/eslint"], "rules": { "design-system/no-raw-element": "error", ... } }`,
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
          The bundle ships with a "use client" banner, so components work in the App Router without wrappers. Import the theme
          from your root layout CSS file and render the providers in a client component.
        </AlertDescription>
      </Alert>
    </div>
  )
}
