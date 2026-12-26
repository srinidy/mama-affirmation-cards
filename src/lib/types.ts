export interface Mood {
  name: string
  group: string
  code: string
}

export interface Card {
  id: string
  number: number
  mood: string
  text: string
  type: string
  stage: string
  referral: boolean
}

export interface Deck {
  moods: Mood[]
  cards: Card[]
}

export type Note = [string, string]

/** A copy of the card as she kept it, so later spreadsheet edits never change it. */
export interface KeptCard {
  cardId: string
  number: number
  date: string
  mood: string
  group: string
  text: string
  note: Note
}
