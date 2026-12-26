import data from '../data/cards.json'
import type { Deck, Mood } from './types.ts'

export const deck: Deck = data

export const HEAVY = 'Hold me gently'

export const GROUPS = [
  { name: HEAVY, caption: 'For the heavy moments', theme: 'rose' },
  { name: 'Let me savor this', caption: 'For the bright moments', theme: 'sage' },
] as const

export const themeOf = (group: string) => (group === HEAVY ? 'rose' : 'sage')

export const slug = (mood: Mood) => mood.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
export const moodFromSlug = (text: string) => deck.moods.find((mood) => slug(mood) === text)
