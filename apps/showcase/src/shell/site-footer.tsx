import { Separator } from 'design-system'
import { Link } from 'react-router'
import { GITHUB_URL, navItems } from './nav'

export function SiteFooter() {
  return (
    <footer className="mt-24">
      <Separator />
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="grid max-w-sm gap-2">
          <p className="font-display text-h2 font-bold tracking-tight">Design System</p>
          <p className="text-fg-muted">
            Components, tokens and usage rules for product screens. Every demo on this site is a real component.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-body text-fg-muted">
          {navItems.map((item) => (
            <Link key={item.to} to={item.to} className="rounded-sm hover:text-fg focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring">
              {item.label}
            </Link>
          ))}
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="rounded-sm hover:text-fg focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring">
            GitHub · org members
          </a>
        </nav>
      </div>
    </footer>
  )
}
