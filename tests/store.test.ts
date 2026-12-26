import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { addDays, localDate, weekOf } from '../src/lib/dates.ts'
import * as store from '../src/lib/store.ts'
import type { KeptCard } from '../src/lib/types.ts'

const card = (date: string, mood = 'Teary'): KeptCard => ({
  cardId: 'TRY-001', number: 1, date, mood, group: 'Hold me gently', text: 'Text', note: ['a', 'b'],
})

let saved: Map<string, string>
beforeEach(() => {
  saved = new Map()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => saved.get(k) ?? null,
    setItem: (k: string, v: string) => void saved.set(k, v),
  })
})
afterEach(() => vi.unstubAllGlobals())

describe('dates', () => {
  it('uses the local calendar date', () => {
    expect(localDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
    expect(localDate(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05')
  })
  it('runs the week from Monday to Sunday', () => {
    const week = weekOf('2026-12-27') // a Sunday
    expect([week[0], week[6]]).toEqual(['2026-12-21', '2026-12-27'])
    expect(weekOf('2026-12-28')[0]).toBe('2026-12-28')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  })
})

describe('week in bloom', () => {
  it('fills only the days a card was kept', () => {
    let state = store.keep(store.load(), card('2026-12-20')) // last week
    state = store.keep(state, card('2026-12-22'))
    state = store.keep(state, card('2026-12-26'))
    const week = store.weekInBloom(state, '2026-12-26')
    expect(week.map((d) => d.bloomed)).toEqual([false, true, false, false, false, true, false])
    expect(week.findIndex((d) => d.today)).toBe(5)
  })
  it('stays in bloom when one card is removed, and empties on clear', () => {
    const kept = store.keep(store.load(), card('2026-12-26'))
    const removed = store.removeKept(kept, '2026-12-26', 'Teary')
    expect(removed.kept).toEqual([])
    expect(removed.bloomed).toEqual(['2026-12-26'])
    expect(store.clearAll(kept).bloomed).toEqual([])
  })
})

describe('saving', () => {
  it('keeps notes and cards across a reload', () => {
    let state = store.writeNote(store.load(), '2026-12-26', 'Teary', ['hello', ''])
    expect(store.noteFor(store.save(state) && store.load(), '2026-12-26', 'Teary')).toEqual(['hello', ''])
    state = store.save(store.keep(state, card('2026-12-26')))
    expect(store.load()).toEqual(state)
  })
  it('keeps one card per mood per day, newest first, and lets the note change', () => {
    let state = store.keep(store.load(), card('2026-12-25'))
    state = store.keep(state, card('2026-12-26'))
    state = store.keep(state, card('2026-12-26'))
    state = store.writeNote(state, '2026-12-26', 'Teary', ['new', ''])
    expect(state.kept.map((k) => [k.date, k.note[0]])).toEqual([['2026-12-26', 'new'], ['2026-12-25', 'a']])
  })
  it('works for the visit when storage is blocked', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => { throw new Error('blocked') },
      setItem: () => { throw new Error('blocked') },
    })
    const state = store.save(store.keep(store.load(), card('2026-12-26')))
    expect(store.load()).toBe(state)
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} })
    store.save(state) // leaves no in-memory copy for other tests
  })
  it('counts one visit a day', () => {
    let state = store.recordVisit(store.load(), '2026-12-25')
    state = store.recordVisit(state, '2026-12-25')
    expect(store.recordVisit(state, '2026-12-28').visits.count).toBe(2)
  })
})

describe('support line', () => {
  const draw = (days: string[]) =>
    days.reduce((s, d) => store.recordDraw(s, d, 'Teary', 'TRY-001', true), store.load())
  it('needs three heavy days in a row', () => {
    expect(store.heavyStreak(draw(['2026-12-24', '2026-12-25', '2026-12-26']), '2026-12-26')).toBe(true)
    expect(store.heavyStreak(draw(['2026-12-23', '2026-12-25', '2026-12-26']), '2026-12-26')).toBe(false)
  })
})
