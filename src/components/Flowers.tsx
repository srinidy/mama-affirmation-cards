const TURNS = [0, 72, 144, 216, 288]

export function Floral() {
  return (
    <svg width="150" height="78" viewBox="0 0 120 64" fill="none" stroke="var(--flower)" strokeWidth="1.1" aria-hidden="true">
      <path d="M6 54 C 34 36, 86 36, 114 54" strokeLinecap="round" />
      <path d="M22 47 C 18 38, 24 31, 32 31 C 33 40, 29 45, 22 47 Z" fill="var(--wash)" />
      <path d="M98 47 C 102 38, 96 31, 88 31 C 87 40, 91 45, 98 47 Z" fill="var(--wash)" />
      <path d="M40 41 C 40 35, 44 32, 48 33 C 47 38, 44 40, 40 41 Z" />
      <path d="M80 41 C 80 35, 76 32, 72 33 C 73 38, 76 40, 80 41 Z" />
      <path d="M60 40 L 60 30" />
      <g transform="translate(60 22)">
        <g fill="var(--wash)">
          {TURNS.map((turn) => (
            <ellipse key={turn} rx="5" ry="9" transform={`rotate(${turn}) translate(0 -8)`} />
          ))}
        </g>
        <circle r="3.4" fill="var(--heart)" stroke="none" />
      </g>
      <circle cx="14" cy="50" r="2.2" fill="var(--flower)" stroke="none" />
      <circle cx="106" cy="50" r="2.2" fill="var(--flower)" stroke="none" />
    </svg>
  )
}

export function Divider() {
  return (
    <svg width="60" height="14" viewBox="0 0 60 14" fill="none" stroke="var(--flower)" aria-hidden="true">
      <path d="M4 7 H 22 M 38 7 H 56" strokeLinecap="round" />
      <path d="M30 2 C 34 5, 34 9, 30 12 C 26 9, 26 5, 30 2 Z" fill="var(--wash)" />
    </svg>
  )
}

export function WeekFlower({ bloomed }: { bloomed: boolean }) {
  return (
    <svg className={bloomed ? 'bloom filled' : 'bloom'} width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
      <g transform="translate(17 18)">
        {TURNS.map((turn) => (
          <ellipse key={turn} rx="5" ry="8" transform={`rotate(${turn}) translate(0 -7)`} />
        ))}
        <circle r="3" />
      </g>
    </svg>
  )
}
