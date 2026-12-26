import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import readWorkbook from 'read-excel-file/node'
import { parseDeck, type Status } from './parse-cards.ts'

/**
 * Which cards are published. Everything is included while the deck is under review.
 * For a wide launch, narrow this to ['Reviewed', 'Live'].
 */
const INCLUDED_STATUSES: Status[] = ['Draft', 'Reviewed', 'Live', 'On canvas']

const source = fileURLToPath(new URL('../data/cards.xlsx', import.meta.url))
const target = fileURLToPath(new URL('../src/data/cards.json', import.meta.url))

try {
  const sheets = await readWorkbook(source)
  const rows = (name: string) => {
    const sheet = sheets.find((s) => s.sheet === name)
    if (!sheet) throw new Error(`The "${name}" sheet is missing.`)
    return sheet.data
  }
  const deck = parseDeck(rows('Cards'), rows('Moods'), INCLUDED_STATUSES)
  await mkdir(new URL('../src/data/', import.meta.url), { recursive: true })
  await writeFile(target, JSON.stringify(deck))
  console.log(`Built ${deck.cards.length} cards across ${deck.moods.length} moods.`)
} catch (error) {
  console.error(`Could not build the cards from data/cards.xlsx:\n${error instanceof Error ? error.message : error}`)
  process.exit(1)
}
