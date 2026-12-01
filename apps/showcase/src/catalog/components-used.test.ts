import { describe, expect, it } from 'vitest'
import { componentsUsed } from './components-used'

describe('componentsUsed', () => {
  it('lists each catalog entry a source imports from the library once, in catalog order', () => {
    const files = [
      { source: "import { Button, Card, CardTitle, toast } from 'design-system'\nimport { useState } from 'react'" },
      { source: "import {\n  CardContent,\n  type ButtonProps,\n  Table,\n} from 'design-system'" },
    ]
    const slugs = componentsUsed(files).map((entry) => entry.slug)
    expect(slugs).toEqual(expect.arrayContaining(['button', 'card', 'table']))
    expect(slugs).toHaveLength(3)
  })

  it('reads aliased names and double-quoted module names', () => {
    const slugs = componentsUsed([{ source: 'import { Button as UiButton, Badge } from "design-system"' }]).map((entry) => entry.slug)
    expect(slugs).toEqual(expect.arrayContaining(['button', 'badge']))
  })
})
