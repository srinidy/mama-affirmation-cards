import { describe, expect, it } from 'vitest'
import deck from '../src/data/cards.json'
import { addDays } from '../src/lib/dates.ts'
import { pickCard, shuffled } from '../src/lib/pick.ts'

const START = '2026-12-20' // the run crosses a new year

describe('daily pick', () => {
  it('gives the same card for the same mood, date and device', () => {
    for (const { name } of deck.moods) {
      expect(pickCard(deck.cards, name, START, 'seed')).toEqual(pickCard(deck.cards, name, START, 'seed'))
    }
  })

  it('repeats nothing until every card in the mood has been seen', () => {
    for (const { name } of deck.moods) {
      const size = deck.cards.filter((c) => c.mood === name).length
      const ids = Array.from({ length: size }, (_, i) => pickCard(deck.cards, name, addDays(START, i), 'seed')!.id)
      expect(new Set(ids).size).toBe(size)
      expect(pickCard(deck.cards, name, addDays(START, size), 'seed')!.id).toBe(ids[0])
    }
  })

  it('only draws cards from the chosen mood', () => {
    expect(pickCard(deck.cards, 'Teary', START, 'seed')!.mood).toBe('Teary')
    expect(pickCard(deck.cards, 'No such mood', START, 'seed')).toBeUndefined()
  })

  it('gives each device its own order', () => {
    const order = (seed: string) => shuffled(deck.cards, 'Anxious', seed).map((c) => c.id)
    expect(order('one')).not.toEqual(order('two'))
  })
})
