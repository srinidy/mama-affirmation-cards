import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { CardScreen } from './components/CardScreen.tsx'
import { HomeScreen } from './components/HomeScreen.tsx'
import { KeptScreen } from './components/KeptScreen.tsx'
import { SupportPanel } from './components/SupportPanel.tsx'
import { localDate } from './lib/dates.ts'
import { moodFromSlug } from './lib/deck.ts'
import { load, recordVisit, save, type State } from './lib/store.ts'

export type Update = (change: (state: State) => State) => void

export function App() {
  const [today, setToday] = useState(localDate)
  const [state, setState] = useState(() => save(recordVisit(load(), localDate())))
  const [route, setRoute] = useState(() => location.hash)
  const [supportOpen, setSupportOpen] = useState(false)

  // Reads the saved copy first, so a second open tab is never overwritten with old data.
  const update = useCallback<Update>((change) => setState(save(change(load()))), [])

  useEffect(() => {
    const onHash = () => setRoute(location.hash)
    // An installed app can stay open overnight. Start the new day on the feelings screen.
    const onReturn = () => {
      const now = localDate()
      if (document.visibilityState !== 'visible' || now === today) return
      setToday(now)
      update((s) => recordVisit(s, now))
      location.hash = ''
    }
    addEventListener('hashchange', onHash)
    document.addEventListener('visibilitychange', onReturn)
    return () => {
      removeEventListener('hashchange', onHash)
      document.removeEventListener('visibilitychange', onReturn)
    }
  }, [today, update])

  // Moving to a new screen starts at its top, with focus on its heading for screen readers.
  const main = useRef<HTMLElement>(null)
  const firstScreen = useRef(true)
  useLayoutEffect(() => {
    if (firstScreen.current) {
      firstScreen.current = false
      return
    }
    scrollTo(0, 0)
    main.current?.querySelector('h1')?.focus({ preventScroll: true })
  }, [route])

  const mood = moodFromSlug(route.replace(/^#\/card\//, ''))
  const openSupport = () => setSupportOpen(true)

  return (
    <div className="page">
      <main ref={main}>
        {mood && route.startsWith('#/card/') ? (
          <CardScreen key={`${mood.name} ${today}`} {...{ mood, today, state, update, openSupport }} />
        ) : route === '#/kept' ? (
          <KeptScreen {...{ state, update }} />
        ) : (
          <HomeScreen {...{ today, state }} />
        )}
      </main>
      <footer>
        <button type="button" className="link" onClick={openSupport}>
          Need support?
        </button>
      </footer>
      <SupportPanel open={supportOpen} onClose={() => setSupportOpen(false)} />
    </div>
  )
}
