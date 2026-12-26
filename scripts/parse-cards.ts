import type { Card, Deck, Mood } from '../src/lib/types.ts'

export const STATUSES = ['Draft', 'Reviewed', 'Live', 'On canvas'] as const
export type Status = (typeof STATUSES)[number]

/** Groups the site has a color theme for, in the order they are shown. */
export const GROUPS = ['Hold me gently', 'Let me savor this'] as const

type Row = readonly unknown[]

const str = (value: unknown) => (value == null ? '' : String(value).trim())
const key = (value: unknown) => str(value).toLowerCase()

function columns(header: Row | undefined, sheet: string, wanted: string[]) {
  return wanted.map((name) => {
    const index = (header ?? []).findIndex((cell) => key(cell) === name.toLowerCase())
    if (index < 0) throw new Error(`${sheet} sheet: the column "${name}" is missing.`)
    return index
  })
}

function parseMoods(rows: readonly Row[]): Mood[] {
  const [order, mood, group, code] = columns(rows[2], 'Moods', ['Order', 'Mood', 'Group', 'Code'])
  const moods: (Mood & { order: number })[] = []
  const errors: string[] = []

  for (const [i, row] of rows.entries()) {
    if (i < 3) continue
    if (row.some((cell) => key(cell) === 'total')) break
    const name = str(row[mood])
    if (!name) continue
    const groupName = GROUPS.find((g) => key(g) === key(row[group]))
    const position = Number(str(row[order]) || NaN)
    if (!groupName) errors.push(`Moods row ${i + 1}: unknown group "${str(row[group])}".`)
    if (Number.isNaN(position)) errors.push(`Moods row ${i + 1}: Order must be a number.`)
    if (moods.some((m) => key(m.name) === key(name))) errors.push(`Moods row ${i + 1}: "${name}" is listed twice.`)
    if (groupName) moods.push({ name, group: groupName, code: str(row[code]), order: position })
  }
  if (errors.length) throw new Error(errors.join('\n'))

  return moods
    .sort((a, b) => a.order - b.order)
    .map(({ name, group: g, code: c }) => ({ name, group: g, code: c }))
}

/** Turns the two sheets into the deck. Throws one error listing every problem found. */
export function parseDeck(
  cardRows: readonly Row[],
  moodRows: readonly Row[],
  includedStatuses: readonly Status[],
): Deck {
  const moods = parseMoods(moodRows)
  const [id, mood, text, type, stage, status, referral] = columns(cardRows[0], 'Cards', [
    'ID', 'Mood', 'Affirmation', 'Type', 'Stage', 'Status', 'Support referral',
  ])
  const cards: Card[] = []
  const errors: string[] = []
  const seen = new Map<string, number>()

  for (const [i, row] of cardRows.entries()) {
    if (i === 0) continue
    // "Card #" is a formula, so it can be filled in on rows that are otherwise empty.
    if (![id, mood, text].some((column) => str(row[column]))) continue
    const at = `Cards row ${i + 1}`
    const cardId = str(row[id])
    const cardMood = moods.find((m) => key(m.name) === key(row[mood]))
    const cardStatus = STATUSES.find((s) => key(s) === key(row[status]))

    if (!cardId) errors.push(`${at}: the ID is missing.`)
    else if (seen.has(key(cardId))) errors.push(`${at}: the ID "${cardId}" is already used on row ${seen.get(key(cardId))}.`)
    else seen.set(key(cardId), i + 1)
    if (!cardMood) errors.push(`${at}: the mood "${str(row[mood])}" is not on the Moods sheet.`)
    if (!str(row[text])) errors.push(`${at}: the card has no text.`)
    if (!cardStatus) errors.push(`${at}: the status "${str(row[status])}" is not one of ${STATUSES.join(', ')}.`)

    if (cardMood && cardStatus && includedStatuses.includes(cardStatus)) {
      cards.push({
        id: cardId,
        number: cards.length + 1,
        mood: cardMood.name,
        text: str(row[text]),
        type: str(row[type]),
        stage: str(row[stage]),
        referral: key(row[referral]) === 'yes',
      })
    }
  }

  if (!errors.length && !cards.length) errors.push('No cards to publish. Check the Status column and INCLUDED_STATUSES.')
  if (errors.length) throw new Error(errors.join('\n'))

  // A mood with nothing to draw would be a dead end, so it stays hidden until it has cards.
  return { moods: moods.filter((m) => cards.some((c) => c.mood === m.name)), cards }
}
