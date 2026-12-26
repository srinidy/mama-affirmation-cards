import { addDays, weekOf } from './dates.ts'
import type { KeptCard, Note } from './types.ts'

const KEY = 'mama-affirmation-cards'

export interface State {
  seed: string
  visits: { count: number; last: string }
  /** Cards drawn today, so a site update cannot swap her card partway through the day. */
  draws: { date: string; byMood: Record<string, string> }
  /** Today's notes, saved as she types. */
  drafts: { date: string; byMood: Record<string, Note> }
  kept: KeptCard[]
  /** Days she kept a card. Separate from `kept` so removing one card never un-blooms a day. */
  bloomed: string[]
  /** Days she drew a Hold me gently card. Only the last few are stored. */
  heavyDays: string[]
  nudgeDismissed: string
}

const newSeed = () => Array.from(crypto.getRandomValues(new Uint32Array(2)), (n) => n.toString(36)).join('')

const fresh = (): State => ({
  seed: newSeed(),
  visits: { count: 0, last: '' },
  draws: { date: '', byMood: {} },
  drafts: { date: '', byMood: {} },
  kept: [],
  bloomed: [],
  heavyDays: [],
  nudgeDismissed: '',
})

// Used when storage is blocked or full, so the site still works for this visit.
let memory: State | undefined

export function load(): State {
  if (memory) return memory
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (saved && typeof saved === 'object') return { ...fresh(), ...saved }
  } catch {
    // Blocked or unreadable storage: start fresh below.
  }
  return save(fresh())
}

export function save(state: State): State {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
    memory = undefined
  } catch {
    memory = state
  }
  return state
}

const add = (dates: string[], date: string) => (dates.includes(date) ? dates : [...dates, date])

export function recordVisit(state: State, today: string): State {
  if (state.visits.last === today) return state
  return { ...state, visits: { count: state.visits.count + 1, last: today } }
}

export function recordDraw(state: State, today: string, mood: string, cardId: string, heavy: boolean): State {
  const byMood = state.draws.date === today ? state.draws.byMood : {}
  return {
    ...state,
    draws: { date: today, byMood: { ...byMood, [mood]: cardId } },
    heavyDays: heavy ? add(state.heavyDays, today).slice(-7) : state.heavyDays,
  }
}

export const findKept = (state: State, date: string, mood: string) =>
  state.kept.find((k) => k.date === date && k.mood === mood)

export function noteFor(state: State, date: string, mood: string): Note {
  const draft = state.drafts.date === date ? state.drafts.byMood[mood] : undefined
  return findKept(state, date, mood)?.note ?? draft ?? ['', '']
}

export function writeNote(state: State, date: string, mood: string, note: Note): State {
  const byMood = state.drafts.date === date ? state.drafts.byMood : {}
  return {
    ...state,
    drafts: { date, byMood: { ...byMood, [mood]: note } },
    kept: state.kept.map((k) => (k.date === date && k.mood === mood ? { ...k, note } : k)),
  }
}

export function keep(state: State, card: KeptCard): State {
  if (findKept(state, card.date, card.mood)) return state
  return { ...state, kept: [card, ...state.kept], bloomed: add(state.bloomed, card.date) }
}

export function removeKept(state: State, date: string, mood: string): State {
  const byMood = { ...state.drafts.byMood }
  if (state.drafts.date === date) delete byMood[mood]
  return {
    ...state,
    drafts: { ...state.drafts, byMood },
    kept: state.kept.filter((k) => !(k.date === date && k.mood === mood)),
  }
}

/** Removes everything personal. The seed and visit count stay, so the daily card holds steady. */
export function clearAll(state: State): State {
  return { ...state, kept: [], bloomed: [], heavyDays: [], drafts: { date: '', byMood: {} } }
}

export function weekInBloom(state: State, today: string) {
  return weekOf(today).map((date) => ({ date, today: date === today, bloomed: state.bloomed.includes(date) }))
}

/** True when she has drawn a Hold me gently card today and on both days before. */
export function heavyStreak(state: State, today: string): boolean {
  return [0, -1, -2].every((offset) => state.heavyDays.includes(addDays(today, offset)))
}
