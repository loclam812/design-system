import { cva } from 'class-variance-authority'
import { focusRing } from '../../lib/focus.js'

export const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md border border-transparent font-medium leading-none',
    'transition-[color,background-color,border-color,--tw-gradient-from,--tw-gradient-to,translate]',
    focusRing,
    'cursor-pointer disabled:not-aria-busy:cursor-not-allowed aria-busy:cursor-progress disabled:opacity-50 aria-busy:opacity-85 not-disabled:not-aria-busy:active:translate-y-px',
    '[&_svg]:size-4 [&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        primary: 'bg-linear-to-b from-primary-hi to-primary-hover text-primary-fg shadow-primary disabled:shadow-none aria-busy:shadow-none not-disabled:not-aria-busy:hover:from-primary not-disabled:not-aria-busy:hover:to-primary-press',
        secondary: 'border-border bg-surface-2 text-fg not-disabled:not-aria-busy:hover:bg-surface-3',
        outline: 'border-border-strong bg-surface text-fg not-disabled:not-aria-busy:hover:bg-surface-2 not-disabled:not-aria-busy:active:bg-surface-3',
        ghost: 'bg-transparent text-fg not-disabled:not-aria-busy:hover:bg-surface-2 not-disabled:not-aria-busy:active:bg-surface-3',
        danger: 'bg-danger text-danger-fg not-disabled:not-aria-busy:hover:bg-danger-hover focus-visible:ring-danger-ring focus-visible:shadow-none',
        link: [
          'relative inline whitespace-normal rounded-sm border-0 text-primary underline-offset-4',
          'not-disabled:not-aria-busy:hover:text-primary-hover not-disabled:not-aria-busy:hover:underline disabled:text-fg-muted aria-busy:text-fg-muted disabled:opacity-100',
          "before:absolute before:inset-x-0 before:top-1/2 before:h-6 before:-translate-y-1/2 before:content-['']",
          'has-[>svg]:inline-flex has-[>svg]:items-center has-[>svg]:gap-1',
        ],
      },
      size: {
        sm: 'h-control-sm px-2.5 text-small',
        md: 'h-control px-3.5 text-body',
        lg: 'h-control-lg px-4.5 text-body-lg',
      },
      iconOnly: { true: 'px-0', false: '' },
    },
    compoundVariants: [
      { iconOnly: true, size: 'sm', className: 'w-control-sm' },
      { iconOnly: true, size: 'md', className: 'w-control' },
      { iconOnly: true, size: 'lg', className: 'w-control-lg' },
      // A text link takes the size of the sentence it sits in, whatever size or iconOnly says.
      { variant: 'link', className: 'h-auto w-auto p-0 text-[length:inherit] leading-[inherit] not-disabled:not-aria-busy:active:translate-y-0' },
    ],
    defaultVariants: { variant: 'primary', size: 'md', iconOnly: false },
  },
)
