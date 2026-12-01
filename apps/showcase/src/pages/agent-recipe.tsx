import { Button, toast } from 'design-system'
import { Copy } from 'lucide-react'

const recipes = import.meta.glob<string>('../../../../packages/design-system/agents/*-page.md', { query: '?raw', import: 'default', eager: true })

export function AgentRecipe({ slug }: { slug: string }) {
  const file = `agents/${slug}-page.md`
  const recipe = recipes[`../../../../packages/design-system/${file}`]
  if (!recipe) return null

  async function copy() {
    try {
      await navigator.clipboard.writeText(recipe!)
      toast.success('Recipe copied', { description: 'Paste it into an agent before it builds the page.' })
    } catch {
      toast.error('Could not copy the recipe', { description: 'Open "Show the recipe" and copy it by hand.' })
    }
  }

  return (
    <section aria-labelledby="agent-recipe" className="grid content-start gap-3">
      <h2 id="agent-recipe" className="font-display text-[16px] font-semibold">Agent recipe</h2>
      <p className="text-small text-fg-muted">
        The package ships these rules and this page as <code className="font-mono text-fg">{file}</code>. An agent that reads
        it builds the page from the same pieces.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" onClick={copy}>
          <Copy aria-hidden />
          Copy recipe
        </Button>
      </div>
      <details className="group rounded-md border border-border bg-surface">
        <summary className="cursor-pointer rounded-md px-3 py-2 text-small font-medium">Show the recipe</summary>
        <pre className="max-h-80 overflow-auto border-t border-border px-3 py-2 font-mono text-caption whitespace-pre-wrap">{recipe}</pre>
      </details>
    </section>
  )
}
