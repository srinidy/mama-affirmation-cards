import { describe, expect, it } from 'vitest'
import { parseDeck, STATUSES } from '../scripts/parse-cards.ts'
import deck from '../src/data/cards.json'

const HEAD = ['Card #', 'ID', 'Group', 'Mood', 'Affirmation', 'Type', 'Stage', 'Language', 'Status', 'Support referral', 'Notes']
const row = (id: string, mood: string, text: string | null, status = 'Draft', referral = 'No') =>
  [null, id, 'ignored', mood, text, 'Affirmation', 'Any', 'English', status, referral, null]
const MOODS = [
  ['Moods'], [],
  ['Order', 'Mood', 'Group', 'Code', 'Card color', "When she'd pick it", 'Cards'],
  [2, 'Happy', 'Let me savor this', 'HAP', 'Sage', '', 1],
  [1, 'Teary', 'Hold me gently', 'TRY', 'Rose', '', 1],
  ['Total', null, null, null, null, null, 2],
  [3, 'After total', 'Hold me gently', 'X', '', '', 0],
]
const parse = (...rows: unknown[][]) => parseDeck([HEAD, ...rows], MOODS, STATUSES)

describe('spreadsheet import', () => {
  it('reads cards in row order and moods by Order, stopping at Total', () => {
    const result = parse(row('H1', 'Happy', ' One '), [450], row('T1', 'Teary', 'Two', 'Live', 'Yes'))
    expect(result.moods.map((m) => m.name)).toEqual(['Teary', 'Happy'])
    expect(result.cards.map((c) => [c.number, c.text, c.referral])).toEqual([[1, 'One', false], [2, 'Two', true]])
  })
  it('fails on a duplicate ID', () => {
    expect(() => parse(row('A', 'Happy', 'x'), row('a', 'Teary', 'y'))).toThrow(/row 3: the ID "a" is already used on row 2/)
  })
  it('fails on an unknown mood', () => {
    expect(() => parse(row('A', 'Hapy', 'x'))).toThrow(/"Hapy" is not on the Moods sheet/)
  })
  it('fails on a card with no text', () => {
    expect(() => parse(row('A', 'Happy', '  '))).toThrow(/no text/)
  })
  it('fails on a mistyped status', () => {
    expect(() => parse(row('A', 'Happy', 'x', 'Drfat'))).toThrow(/status "Drfat"/)
  })
  it('publishes only the included statuses', () => {
    const rows = [HEAD, row('A', 'Happy', 'x'), row('B', 'Teary', 'y', 'Live')]
    const result = parseDeck(rows, MOODS, ['Live'])
    expect(result.cards.map((c) => [c.id, c.number])).toEqual([['B', 1]])
    expect(result.moods.map((m) => m.name)).toEqual(['Teary'])
  })
  it('imports the real card bank, heavy moods first', () => {
    const groups = deck.moods.map((m) => m.group)
    expect(groups).toEqual([...groups].sort()) // "Hold…" before "Let…"
    expect(deck.cards.at(-1)!.number).toBe(deck.cards.length)
  })
})
