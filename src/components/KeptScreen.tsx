import { useState } from 'react'
import type { Update } from '../App.tsx'
import { formatDate } from '../lib/dates.ts'
import { themeOf } from '../lib/deck.ts'
import { clearAll, removeKept, type State } from '../lib/store.ts'
import type { KeptCard } from '../lib/types.ts'
import { Dialog } from './Dialog.tsx'

export function KeptScreen({ state, update }: { state: State; update: Update }) {
  const [removing, setRemoving] = useState<KeptCard | 'all'>()
  const close = () => setRemoving(undefined)
  const all = removing === 'all'

  const confirm = () => {
    if (removing === 'all') update(clearAll)
    else if (removing) update((s) => removeKept(s, removing.date, removing.mood))
    close()
    document.querySelector('h1')?.focus()
  }

  return (
    <>
      <a className="link back" href="#/">
        <span aria-hidden="true">‹ </span>Back to feelings
      </a>
      <h1 tabIndex={-1}>Your kept cards</h1>

      {state.kept.length === 0 ? (
        <p className="empty">The cards you keep will rest here</p>
      ) : (
        <>
          <p className="lead">These cards and notes stay on this phone.</p>
          <ul className="kept">
            {state.kept.map((card) => (
              <li key={`${card.date} ${card.mood}`} className={`theme-${themeOf(card.group)}`}>
                <p className="label">{formatDate(card.date, { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                <h2>{card.mood}</h2>
                <p>{card.text}</p>
                {card.note.some(Boolean) && (
                  <p className="note">
                    {card.note.filter(Boolean).map((line, i) => <span key={i}>{line}</span>)}
                  </p>
                )}
                <button
                  type="button"
                  className="link"
                  aria-label={`Remove the ${card.mood} card from ${formatDate(card.date, { month: 'long', day: 'numeric' })}`}
                  onClick={() => setRemoving(card)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="link clear" onClick={() => setRemoving('all')}>Clear everything</button>
        </>
      )}

      <Dialog open={!!removing} onClose={close} title={all ? 'Clear everything?' : 'Remove this card?'}>
        <p>
          {all
            ? 'This removes every kept card, note and flower from this phone. It cannot be undone.'
            : 'The card and its note will be removed from this phone. It cannot be undone.'}
        </p>
        <button type="button" className="main-button quiet" onClick={close}>Keep {all ? 'them' : 'it'}</button>
        <button type="button" className="main-button" onClick={confirm}>{all ? 'Clear everything' : 'Remove'}</button>
      </Dialog>
    </>
  )
}
