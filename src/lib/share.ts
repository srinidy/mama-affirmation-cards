import type { Card } from './types.ts'

const THEMES = {
  rose: { paper: '#FBF1EE', edge: '#EED7D2', flower: '#B9726E', wash: 'rgba(185,114,110,0.12)', heart: '#B9726E', label: '#6E3F45' },
  sage: { paper: '#F5F5EA', edge: '#DCDEC6', flower: '#76875A', wash: 'rgba(118,135,90,0.12)', heart: '#C49A3E', label: '#4C5634' },
}
type Theme = (typeof THEMES)['rose']

const W = 1080
const H = 1350

function drawFloral(ctx: CanvasRenderingContext2D, theme: Theme, y: number, scale: number) {
  ctx.save()
  ctx.translate(W / 2 - 60 * scale, y)
  ctx.scale(scale, scale)
  ctx.strokeStyle = theme.flower
  ctx.lineWidth = 1.1
  ctx.lineCap = 'round'
  const path = (d: string, washed: boolean) => {
    const shape = new Path2D(d)
    ctx.fillStyle = theme.wash
    if (washed) ctx.fill(shape)
    ctx.stroke(shape)
  }
  const dot = (x: number, cy: number, r: number, color: string) => {
    ctx.beginPath()
    ctx.arc(x, cy, r, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
  }
  path('M6 54 C 34 36, 86 36, 114 54', false)
  path('M22 47 C 18 38, 24 31, 32 31 C 33 40, 29 45, 22 47 Z', true)
  path('M98 47 C 102 38, 96 31, 88 31 C 87 40, 91 45, 98 47 Z', true)
  path('M40 41 C 40 35, 44 32, 48 33 C 47 38, 44 40, 40 41 Z', false)
  path('M80 41 C 80 35, 76 32, 72 33 C 73 38, 76 40, 80 41 Z', false)
  path('M60 40 L 60 30', false)
  for (let i = 0; i < 5; i++) {
    ctx.save()
    ctx.translate(60, 22)
    ctx.rotate((i * 72 * Math.PI) / 180)
    ctx.beginPath()
    ctx.ellipse(0, -8, 5, 9, 0, 0, Math.PI * 2)
    ctx.fillStyle = theme.wash
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }
  dot(60, 22, 3.4, theme.heart)
  dot(14, 50, 2.2, theme.flower)
  dot(106, 50, 2.2, theme.flower)
  ctx.restore()
}

/** Canvas letter spacing is missing in some Safari versions, so letters are placed one by one. */
function spacedWidth(ctx: CanvasRenderingContext2D, text: string, spacing: number) {
  return [...text].reduce((sum, ch) => sum + ctx.measureText(ch).width + spacing, -spacing)
}

function drawSpaced(ctx: CanvasRenderingContext2D, text: string, y: number, spacing: number) {
  let x = (W - spacedWidth(ctx, text, spacing)) / 2
  for (const ch of text) {
    ctx.fillText(ch, x, y)
    x += ctx.measureText(ch).width + spacing
  }
}

function wrap(ctx: CanvasRenderingContext2D, text: string, spacing: number, max: number): string[] {
  const lines: string[] = []
  for (const word of text.split(/\s+/)) {
    const joined = lines.length ? `${lines.at(-1)} ${word}` : word
    if (lines.length && spacedWidth(ctx, joined, spacing) <= max) lines[lines.length - 1] = joined
    else lines.push(word)
  }
  return lines
}

/** Her note is deliberately not a parameter here, so it can never reach the image. */
export async function drawCardImage(card: Card, themeName: 'rose' | 'sage'): Promise<Blob> {
  await Promise.all([
    document.fonts.load('500 50px Jost'),
    document.fonts.load('400 26px Jost'),
    document.fonts.load('italic 400 64px "Cormorant Garamond"'),
  ])
  const theme = THEMES[themeName]
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not available.')

  ctx.fillStyle = '#FFFBF8'
  ctx.fillRect(0, 0, W, H)
  ctx.beginPath()
  ctx.roundRect(60, 60, W - 120, H - 120, 56)
  ctx.fillStyle = theme.paper
  ctx.fill()
  ctx.strokeStyle = theme.edge
  ctx.lineWidth = 3
  ctx.stroke()

  drawFloral(ctx, theme, 150, 3.4)

  ctx.fillStyle = theme.label
  ctx.font = '400 26px Jost'
  drawSpaced(ctx, "TODAY'S FEELING", 440, 5)
  ctx.font = 'italic 400 72px "Cormorant Garamond"'
  drawSpaced(ctx, card.mood, 520, 0)

  // Shrinks a long affirmation until it fits the space between the mood and the divider.
  let size = 54
  let lines: string[]
  do {
    size -= 2
    ctx.font = `500 ${size}px Jost`
    lines = wrap(ctx, card.text.toUpperCase(), size * 0.12, W - 280)
  } while (lines.length * size * 1.55 > 560 && size > 24)
  // Narrows the column while the line count holds, so no word is left alone on the last line.
  for (let max = W - 300; max > 400; max -= 20) {
    const narrower = wrap(ctx, card.text.toUpperCase(), size * 0.12, max)
    if (narrower.length > lines.length || narrower.some((l) => spacedWidth(ctx, l, size * 0.12) > max)) break
    lines = narrower
  }
  const lineHeight = size * 1.55
  ctx.fillStyle = '#3A2A2C'
  const top = 850 - (lines.length * lineHeight) / 2 + size
  lines.forEach((line, i) => drawSpaced(ctx, line, top + i * lineHeight, size * 0.12))

  ctx.save()
  ctx.translate(W / 2 - 75, 850 + (lines.length * lineHeight) / 2 + 55)
  ctx.scale(2.5, 2.5)
  ctx.strokeStyle = theme.flower
  ctx.lineCap = 'round'
  ctx.stroke(new Path2D('M4 7 H 22 M 38 7 H 56'))
  const petal = new Path2D('M30 2 C 34 5, 34 9, 30 12 C 26 9, 26 5, 30 2 Z')
  ctx.fillStyle = theme.wash
  ctx.fill(petal)
  ctx.stroke(petal)
  ctx.restore()

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No image was made.'))), 'image/png'),
  )
}

export async function shareImage(blob: Blob): Promise<'shared' | 'cancelled' | 'downloaded'> {
  const file = new File([blob], 'mama-affirmation-card.png', { type: 'image/png' })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return 'shared'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
      // Any other refusal falls through to a download.
    }
  }
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  return 'downloaded'
}
