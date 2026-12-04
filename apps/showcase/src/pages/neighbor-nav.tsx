import { Button } from 'design-system'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from 'react-router'

export interface Neighbor {
  to: string
  label: string
}

function NeighborLink({ neighbor, direction }: { neighbor?: Neighbor; direction: 'prev' | 'next' }) {
  if (!neighbor) return null
  return (
    <Button asChild variant="outline" className={direction === 'next' ? 'ms-auto' : undefined}>
      <Link to={neighbor.to} rel={direction}>
        {direction === 'prev' && <ArrowLeft className="rtl:rotate-180" />}
        {neighbor.label}
        {direction === 'next' && <ArrowRight className="rtl:rotate-180" />}
      </Link>
    </Button>
  )
}

export function NeighborNav({ label, prev, next }: { label: string; prev?: Neighbor; next?: Neighbor }) {
  return (
    <nav aria-label={label} className="flex flex-wrap justify-between gap-3 border-t border-border pt-6">
      <NeighborLink neighbor={prev} direction="prev" />
      <NeighborLink neighbor={next} direction="next" />
    </nav>
  )
}
