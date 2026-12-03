import { type ClassValue, clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

const twMerge = extendTailwindMerge({
  extend: {
    theme: { spacing: ['control-sm', 'control', 'control-lg'] },
    classGroups: {
      'font-size': [{ text: ['display', 'h1', 'h2', 'body-lg', 'body', 'small', 'caption', 'micro'] }],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
