import { createContext } from 'react'

export type Tone = 'neutral' | 'success' | 'error'
export type Notify = (message: string, tone?: Tone) => void

export const NotifyContext = createContext<Notify | null>(null)
