import { useEffect, useRef, useState } from 'react'
import type { Update } from '../App.tsx'
import { deck, HEAVY, themeOf } from '../lib/deck.ts'
import { pickCard } from '../lib/pick.ts'
import { drawCardImage, shareImage } from '../lib/share.ts'
import { findKept, heavyStreak, keep, noteFor, recordDraw, type State, writeNote } from '../lib/store.ts'
import type { Mood, Note } from '../lib/types.ts'
import { Divider, Floral } from './Flowers.tsx'

interface Props {
  mood: Mood
  today: string
  state: State
  update: Update
  openSupport: () => void
}

export function CardScreen({ mood, today, state, update, openSupport }: Props) {
  // The card already drawn today wins, so a deck update cannot swap it during the day.
  const [card] = useState(() => {
    const drawn = state.draws.date === today ? state.draws.byMood[mood.name] : undefined
    return deck.cards.find((c) => c.id === drawn) ?? pickCard(deck.cards, mood.name, today, state.seed)!
  })
  const heavy = mood.group === HEAVY
  const [sharing, setSharing] = useState(false)
  const [message, setMessage] = useState('')
  const image = useRef<Promise<Blob>>(undefined)
  const keptMessage = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    update((s) => recordDraw(s, today, mood.name, card.id, heavy))
    // Drawn ahead of time: phones only allow sharing right after a tap.
    image.current = drawCardImage(card, themeOf(mood.group))
    image.current.catch(() => {})
  }, [card, heavy, mood, today, update])

  const kept = findKept(state, today, mood.name)
  const note = noteFor(state, today, mood.name)

  const setLine = (line: 0 | 1, text: string) => {
    const next: Note = [...note]
    next[line] = text
    update((s) => writeNote(s, today, mood.name, next))
  }

  const onKeep = () => {
    update((s) =>
      keep(s, { cardId: card.id, number: card.number, date: today, mood: mood.name, group: mood.group, text: card.text, note }),
    )
    // The button is about to be replaced, so hand focus to the message that takes its place.
    requestAnimationFrame(() => keptMessage.current?.focus())
  }

  const onShare = async () => {
    setSharing(true)
    setMessage('')
    try {
      const blob = await (image.current ?? drawCardImage(card, themeOf(mood.group)))
      if ((await shareImage(blob)) === 'downloaded') setMessage('Your card image has been saved.')
    } catch {
      image.current = undefined
      setMessage('The image could not be made this time. You can try again.')
    }
    setSharing(false)
  }

  return (
    <>
      <a className="link back" href="#/">
        <span aria-hidden="true">‹ </span>Choose another feeling
      </a>

      <article className={`card theme-${themeOf(mood.group)}`}>
        <Floral />
        <p className="label">Today's feeling</p>
        <h1 className="mood" tabIndex={-1}>{mood.name}</h1>
        <p className="affirmation">{card.text}</p>
        <Divider />
        <fieldset>
          <legend className="label">A note for myself</legend>
          {([0, 1] as const).map((line) => (
            <input
              key={line}
              type="text"
              aria-label={`Note, line ${line + 1}`}
              placeholder={line === 0 ? "What's on my heart…" : undefined}
              maxLength={60}
              autoComplete="off"
              value={note[line]}
              onChange={(e) => setLine(line, e.target.value)}
            />
          ))}
        </fieldset>
        <p className="label number">Card {card.number} of {deck.cards.length}</p>
      </article>
      <p className="hint">Your notes stay on this phone.</p>

      {heavy && heavyStreak(state, today) && state.nudgeDismissed !== today && (
        <aside className="nudge">
          <p>
            The last few days have held a lot. You deserve company in this.{' '}
            <button type="button" className="link" onClick={openSupport}>See who you can reach</button>
          </p>
          <button
            type="button"
            className="close"
            aria-label="Hide this message"
            onClick={() => update((s) => ({ ...s, nudgeDismissed: today }))}
          >
            <span aria-hidden="true">×</span>
          </button>
        </aside>
      )}

      {kept ? (
        <p className="kept-message" ref={keptMessage} tabIndex={-1}>Kept. Today's flower has bloomed.</p>
      ) : (
        <button type="button" className="main-button" onClick={onKeep}>Keep this card</button>
      )}
      <button type="button" className="main-button quiet" onClick={onShare} disabled={sharing}>
        Share this card
      </button>
      <p className="hint" role="status">{message}</p>
    </>
  )
}
