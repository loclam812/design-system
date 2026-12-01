import { createContext } from 'react'

/** True inside a scaled preview card, where a screen must not listen for app-wide shortcuts. */
export const InPreview = createContext(false)
