import { dayNumber } from './dates.ts'
import type { Card } from './types.ts'

/** Small, stable string hash (FNV-1a with a final mix). */
function hash(text: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193)
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b)
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35)
  return (h ^ (h >>> 16)) >>> 0
}

/** One mood's cards in this device's own order. */
export function shuffled(cards: Card[], mood: string, seed: string): Card[] {
  return cards
    .filter((card) => card.mood === mood)
    .map((card) => ({ card, rank: hash(`${seed}|${card.id}`) }))
    .sort((a, b) => a.rank - b.rank || (a.card.id < b.card.id ? -1 : 1))
    .map(({ card }) => card)
}

/** Steps through the shuffled order one card a day, so nothing repeats until all are seen. */
export function pickCard(cards: Card[], mood: string, date: string, seed: string): Card | undefined {
  const order = shuffled(cards, mood, seed)
  return order[dayNumber(date) % order.length]
}
