import { render, screen } from '@testing-library/react'
import { TooltipProvider } from 'design-system'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { CodeBlock } from './code-block'

const styles = readFileSync(join(process.cwd(), 'src/styles.css'), 'utf8')

describe('code', () => {
  it('reads code left to right on a right-to-left page', () => {
    const rule = styles.match(/pre, code, kbd, samp \{([^}]*)\}/)?.[1] ?? ''
    expect(rule).toContain('direction: ltr')
    expect(rule).toContain('unicode-bidi: isolate')
  })

  it('keeps a code block, its scrolling and its copy button left to right on a right-to-left page', () => {
    const { container } = render(<TooltipProvider><div dir="rtl"><CodeBlock code={'@import "tailwindcss";'} lang="css" /></div></TooltipProvider>)
    expect(container.querySelector('.code-block')).toHaveAttribute('dir', 'ltr')
  })

  it('disables Copy while there is no code to copy', () => {
    render(<TooltipProvider><CodeBlock code="" lang="tsx" /></TooltipProvider>)
    expect(screen.getByRole('button', { name: 'Copy code' })).toBeDisabled()
  })
})
