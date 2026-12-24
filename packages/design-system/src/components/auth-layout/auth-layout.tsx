import { useId, type ComponentProps, type ReactNode } from 'react'
import { cn } from '../../lib/cn.js'
import { MainLandmark } from '../../lib/main-landmark.js'

export interface AuthLayoutProps extends Omit<ComponentProps<'div'>, 'children'> {
  logo?: ReactNode
  brand: ReactNode
  headline: ReactNode
  description: ReactNode
  stat?: { value: ReactNode; label: ReactNode }
  footer?: ReactNode
  children: ReactNode
}

/**
 * The root is its own `@container`, so the brand panel hides below 760px of its own width with no ancestor container needed.
 *
 * Rules:
 * - The frame for sign-in, register and password screens: a brand panel on the left, the form column on the right.
 * - `logo` is an icon, shown in a tile; `brand` is the product name and names the panel for assistive technology. `headline` and `description` say what the product is for; `stat` is one key figure with its label; `footer` is one small line such as hosting or compliance.
 * - Put an AuthHeader first in the form column, then the form.
 * - In forced colors (Windows contrast themes) the brand panel has an edge.
 * - Accessibility: the brand panel is an `aside` named by the brand text and is removed from assistive tech below 760px along with its content; the logo tile and the dot pattern are hidden; the form column is the `main` landmark (to show AuthLayout inside a page that has its own `main`, wrap it in EmbeddedScreen); AuthHeader's title is the page `h1`, so the screen has one heading to name it.
 */
export function AuthLayout({ logo, brand, headline, description, stat, footer, className, children, ...props }: AuthLayoutProps) {
  const brandId = useId()
  return (
    <div data-slot="auth-layout" className={cn('@container grid min-h-full bg-bg text-fg', className)} {...props}>
      <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,6fr)] @max-[760px]:grid-cols-1">
        <aside
          data-slot="auth-layout-brand"
          aria-labelledby={brandId}
          className="relative flex flex-col justify-between gap-10 overflow-hidden bg-linear-to-br from-primary-press to-primary p-10 text-primary-fg @max-[760px]:hidden"
        >
          <div aria-hidden className="absolute inset-0 opacity-20 bg-[radial-gradient(currentColor_1px,transparent_1px)] bg-size-[22px_22px]" />
          <div className="relative flex items-center gap-2.5 font-display text-h2 font-bold">
            {logo && <span aria-hidden className="grid size-9 place-items-center rounded-md bg-primary-fg/15 [&>svg]:size-5">{logo}</span>}
            <span id={brandId}>{brand}</span>
          </div>
          <div className="relative grid max-w-[34ch] gap-3">
            <p className="font-display text-display">{headline}</p>
            <div className="text-body opacity-85">{description}</div>
            {stat && (
              <div data-slot="auth-layout-stat" className="mt-3 grid gap-0.5">
                <span className="font-display text-display">{stat.value}</span>
                <span className="text-small opacity-80">{stat.label}</span>
              </div>
            )}
          </div>
          {footer ? <div data-slot="auth-layout-footer" className="relative text-small opacity-75">{footer}</div> : <span />}
        </aside>
        <MainLandmark className="grid place-items-center p-8 @max-[480px]:p-5">
          <div className="grid w-full max-w-100 gap-6">{children}</div>
        </MainLandmark>
      </div>
    </div>
  )
}

export interface AuthHeaderProps extends Omit<ComponentProps<'div'>, 'title'> {
  title: ReactNode
  description?: ReactNode
  headingLevel?: 1 | 2 | 3
}

/**
 * Rules:
 * - The title of an auth screen, with one muted sentence below it.
 * - The title is the page `<h1>` by default; use `headingLevel` only when the page already has one.
 */
export function AuthHeader({ title, description, headingLevel = 1, className, ...props }: AuthHeaderProps) {
  const Heading = `h${headingLevel}` as const
  return (
    <div data-slot="auth-header" className={cn('grid gap-1.5', className)} {...props}>
      <Heading className="font-display text-h1">{title}</Heading>
      {description && <p className="text-body text-fg-muted">{description}</p>}
    </div>
  )
}
