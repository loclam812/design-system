import { Toaster } from 'design-system'
import type { ReactNode } from 'react'

export default function AppRoot({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Toaster />
    </>
  )
}
