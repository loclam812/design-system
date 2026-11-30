import { Button, Card, EmptyState, Input, InputGroup, InputGroupClear, InputGroupIcon } from 'design-system'
import { Search } from 'lucide-react'
import { useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { catalog } from '../catalog/catalog'
import { ThumbStage } from '../catalog/thumb-stage'
import { groups, type CatalogEntry } from '../catalog/types'
import { PageHeading } from './page-heading'

function matches(entry: CatalogEntry, query: string) {
  const haystack = `${entry.name} ${entry.slug} ${entry.summary} ${entry.exports.join(' ')}`.toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word))
}

function EntryCard({ entry, index }: { entry: CatalogEntry; index: number }) {
  const { Thumbnail } = entry
  return (
    <Link
      to={`/components/${entry.slug}`}
      style={{ '--i': index % 3 } as CSSProperties}
      className="scroll-reveal group block rounded-lg outline-none transition-[translate,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-lg focus-visible:ring-3 focus-visible:ring-ring motion-reduce:hover:translate-y-0"
    >
      <Card className="h-full content-start gap-0 overflow-hidden p-0 transition-colors group-hover:border-primary/40">
        <ThumbStage><Thumbnail /></ThumbStage>
        <div className="grid gap-1 p-4">
          <h3 className="font-display text-[15px] font-semibold">{entry.name}</h3>
          <p className="line-clamp-2 text-small text-fg-muted">{entry.summary}</p>
        </div>
      </Card>
    </Link>
  )
}

export function ComponentsIndexPage() {
  const [query, setQuery] = useState('')
  const filterRef = useRef<HTMLInputElement>(null)
  const clear = () => {
    setQuery('')
    filterRef.current?.focus()
  }
  const visible = catalog.filter((entry) => matches(entry, query))

  return (
    <div className="grid gap-10">
      <PageHeading title="Components">Every component of the library, with live demos, usage rules and code.</PageHeading>

      <InputGroup className="max-w-sm">
        <InputGroupIcon><Search /></InputGroupIcon>
        <Input
          ref={filterRef}
          type="search"
          aria-label="Filter components"
          placeholder="Filter components"
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <InputGroupClear aria-label="Clear filter" value={query} onClear={clear} />
      </InputGroup>

      <p role="status" className="sr-only">{visible.length} components</p>

      {visible.length === 0 && (
        <EmptyState
          title="No components match"
          description={`Nothing found for "${query}".`}
          action={<Button variant="secondary" size="sm" onClick={clear}>Clear filter</Button>}
        />
      )}

      {groups.map((group) => {
        const entries = visible.filter((entry) => entry.group === group)
        if (entries.length === 0) return null
        return (
          <section key={group} aria-labelledby={`group-${group}`} className="grid gap-4">
            <h2 id={`group-${group}`} className="flex items-baseline gap-2 font-display text-[20px] font-semibold">
              {group}
              <span className="text-small font-normal text-fg-muted">{entries.length}</span>
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {entries.map((entry, index) => <EntryCard key={entry.slug} entry={entry} index={index} />)}
            </div>
          </section>
        )
      })}
    </div>
  )
}
