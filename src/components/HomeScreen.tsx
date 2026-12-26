import { useState } from 'react'
import { formatDate } from '../lib/dates.ts'
import { deck, GROUPS, slug } from '../lib/deck.ts'
import { type State, weekInBloom } from '../lib/store.ts'
import type { Mood } from '../lib/types.ts'
import { WeekFlower } from './Flowers.tsx'

export function HomeScreen({ today, state }: { today: string; state: State }) {
  const [chosen, setChosen] = useState<Mood>()

  return (
    <>
      <p className="label">
        {formatDate(today, { weekday: 'long' })} · Day {state.visits.count}
      </p>
      <h1 tabIndex={-1}>How are you arriving today, mama?</h1>
      <p className="lead">Every feeling is welcome here. Pick the one closest to now.</p>

      <section className="week" aria-labelledby="week-title">
        <h2 id="week-title" className="label">Your week in bloom</h2>
        <ol>
          {weekInBloom(state, today).map((day) => (
            <li key={day.date} className={day.today ? 'today' : undefined}>
              <WeekFlower bloomed={day.bloomed} />
              <span className="sr-only">
                {formatDate(day.date, { weekday: 'long' })}
                {day.today && ', today'}
                {day.bloomed && ', in bloom'}
              </span>
              <span aria-hidden="true">{day.today ? 'Today' : formatDate(day.date, { weekday: 'narrow' })}</span>
            </li>
          ))}
        </ol>
      </section>

      {GROUPS.map((group) => (
        <section key={group.name} className={`group theme-${group.theme}`} aria-label={group.name}>
          <h2>{group.name}</h2>
          <p>{group.caption}</p>
          <div className="pills">
            {deck.moods
              .filter((mood) => mood.group === group.name)
              .map((mood) => (
                <button
                  key={mood.name}
                  type="button"
                  className="pill"
                  aria-pressed={chosen === mood}
                  onClick={() => setChosen(chosen === mood ? undefined : mood)}
                >
                  {mood.name}
                </button>
              ))}
          </div>
        </section>
      ))}

      {chosen ? (
        <a className="main-button" href={`#/card/${slug(chosen)}`}>Draw today's card</a>
      ) : (
        <p className="empty">Choose a feeling to draw your card</p>
      )}

      <a className="link kept-link" href="#/kept">Your kept cards</a>
    </>
  )
}
