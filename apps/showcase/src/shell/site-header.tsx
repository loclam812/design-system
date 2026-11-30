import {
  Button,
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from 'design-system'
import { GitBranch, Menu } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router'
import { GITHUB_URL, navItems } from './nav'
import { ThemeControls } from './theme-controls'

const linkClasses =
  'whitespace-nowrap rounded-md px-3 py-1.5 text-body font-medium text-fg-muted transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring aria-[current=page]:bg-primary-soft aria-[current=page]:text-primary-soft-fg'

function Logo() {
  return (
    <Link
      to="/"
      className="flex items-baseline gap-2 rounded-md font-display text-h2 font-bold tracking-tight focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
    >
      Design System
    </Link>
  )
}

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="ml-4 hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClasses}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ThemeControls className="hidden items-center gap-2 xl:flex" />
          <Tooltip>
            <TooltipTrigger asChild>
              <Button asChild variant="ghost" iconOnly>
                <a href={GITHUB_URL} target="_blank" rel="noreferrer" aria-label="GitHub · org members">
                  <GitBranch />
                </a>
              </Button>
            </TooltipTrigger>
            <TooltipContent>GitHub · org members</TooltipContent>
          </Tooltip>
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" iconOnly aria-label="Open menu" className="xl:hidden">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
                <SheetDescription>Browse the site and set the preview theme.</SheetDescription>
              </SheetHeader>
              <SheetBody className="grid content-start gap-6">
                <nav aria-label="Mobile" className="grid gap-1">
                  {navItems.map((item) => (
                    <NavLink key={item.to} to={item.to} className={linkClasses} onClick={() => setMenuOpen(false)}>
                      {item.label}
                    </NavLink>
                  ))}
                </nav>
                <ThemeControls className="grid justify-start gap-3" />
              </SheetBody>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
