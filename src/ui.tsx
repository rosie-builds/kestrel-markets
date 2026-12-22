import { useEffect, useMemo, useRef, useState } from 'react'
import { ASSETS, Candle, Asset } from './data'

/* ---------- scroll reveal ---------- */
export function Reveal({
  children,
  delay = 0,
  as: Tag = 'div',
  className = '',
}: {
  children: React.ReactNode
  delay?: number
  as?: any
  className?: string
}) {
  const ref = useRef<HTMLElement | null>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      setShown(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setShown(true)
            io.disconnect()
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <Tag
      ref={ref as any}
      className={`reveal ${shown ? 'is-in' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  )
}

/* ---------- counters ---------- */
export function Counter({
  value,
  decimals = 0,
  suffix = '',
  prefix = '',
  duration = 1600,
}: {
  value: number
  decimals?: number
  suffix?: string
  prefix?: string
  duration?: number
}) {
  const ref = useRef<HTMLSpanElement | null>(null)
  const [display, setDisplay] = useState(0)
  const started = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const run = () => {
      if (started.current) return
      started.current = true
      if (reduce) {
        setDisplay(value)
        return
      }
      const t0 = performance.now()
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / duration)
        const eased = 1 - Math.pow(1 - p, 3)
        setDisplay(value * eased)
        if (p < 1) requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    }
    if (typeof IntersectionObserver === 'undefined') {
      run()
      return
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && run()),
      { threshold: 0.4 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [value, duration])

  const text = display.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
  return (
    <span ref={ref} className="num">
      {prefix}
      {text}
      {suffix}
    </span>
  )
}

/* ---------- sparkline ---------- */
export function Sparkline({
  values,
  positive = true,
  width = 132,
  height = 40,
  animate = true,
  id,
}: {
  values: number[]
  positive?: boolean
  width?: number
  height?: number
  animate?: boolean
  id: string
}) {
  const { line, area } = useMemo(() => {
    const min = Math.min(...values)
    const max = Math.max(...values)
    const span = max - min || 1
    const pts = values.map((v, i) => {
      const x = (i / (values.length - 1)) * width
      const y = height - 3 - ((v - min) / span) * (height - 6)
      return [x, y]
    })
    const d = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ')
    return { line: d, area: `${d} L${width} ${height} L0 ${height} Z` }
  }, [values, width, height])

  const stroke = positive ? 'var(--pos)' : 'var(--neg)'
  return (
    <svg className={`spark ${animate ? 'spark-anim' : ''}`} viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true">
      <defs>
        <linearGradient id={`sg-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#sg-${id})`} />
      <path d={line} fill="none" stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

/* ---------- candle chart ---------- */
export function CandleChart({
  data,
  width = 720,
  height = 300,
  animateKey = 'a',
  showVolume = true,
  label = true,
}: {
  data: Candle[]
  width?: number
  height?: number
  animateKey?: string
  showVolume?: boolean
  label?: boolean
}) {
  const padTop = 10
  const padBottom = showVolume ? 46 : 18
  const padRight = label ? 54 : 6
  const plotH = height - padTop - padBottom
  const min = Math.min(...data.map((d) => d.l))
  const max = Math.max(...data.map((d) => d.h))
  const span = max - min || 1
  const step = (width - padRight) / data.length
  const bodyW = Math.max(1.6, step * 0.56)

  const y = (v: number) => padTop + (1 - (v - min) / span) * plotH
  const volMax = Math.max(...data.map((d) => d.v))

  const ma = data.map((d, i) => {
    const from = Math.max(0, i - 8)
    const slice = data.slice(from, i + 1)
    const avg = slice.reduce((s, k) => s + k.c, 0) / slice.length
    return [i * step + step / 2, y(avg)] as [number, number]
  })
  const maPath = ma.map(([x, yy], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${yy.toFixed(1)}`).join(' ')

  const gridLines = [0, 0.25, 0.5, 0.75, 1]
  const last = data[data.length - 1]

  return (
    <svg key={animateKey} className="candlechart" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label="Simulated price chart">
      {gridLines.map((g) => (
        <line key={g} x1="0" x2={width - padRight} y1={padTop + g * plotH} y2={padTop + g * plotH} className="chart-grid" />
      ))}
      {label &&
        gridLines.map((g) => (
          <text key={`t${g}`} x={width - padRight + 8} y={padTop + g * plotH + 4} className="chart-axis">
            {(max - g * span).toLocaleString('en-US', { maximumFractionDigits: min < 10 ? 4 : 1 })}
          </text>
        ))}
      {data.map((d, i) => {
        const x = i * step + step / 2
        const up = d.c >= d.o
        const top = y(Math.max(d.o, d.c))
        const bot = y(Math.min(d.o, d.c))
        const cls = up ? 'candle-up' : 'candle-down'
        return (
          <g key={i} className={`candle ${cls}`} style={{ animationDelay: `${i * 9}ms` }}>
            <line x1={x} x2={x} y1={y(d.h)} y2={y(d.l)} strokeWidth="1" />
            <rect x={x - bodyW / 2} y={top} width={bodyW} height={Math.max(1.2, bot - top)} rx="0.8" />
            {showVolume && (
              <rect
                className="candle-vol"
                x={x - bodyW / 2}
                y={height - 6 - (d.v / volMax) * 30}
                width={bodyW}
                height={(d.v / volMax) * 30}
                rx="0.8"
              />
            )}
          </g>
        )
      })}
      <path d={maPath} className="ma-line" fill="none" strokeWidth="1.4" />
      <line x1="0" x2={width - padRight} y1={y(last.c)} y2={y(last.c)} className="last-line" />
      {label && (
        <g className="last-tag">
          <rect x={width - padRight + 2} y={y(last.c) - 9} width={padRight - 4} height={18} rx="3" />
          <text x={width - padRight + 8} y={y(last.c) + 4} className="last-tag-text">
            {last.c.toLocaleString('en-US', { maximumFractionDigits: min < 10 ? 4 : 1 })}
          </text>
        </g>
      )}
    </svg>
  )
}

/* ---------- live simulated quotes ---------- */
export interface Quote {
  price: number
  change: number
  dir: 1 | -1 | 0
}

export function useLiveQuotes(assets: Asset[] = ASSETS, intervalMs = 2400) {
  const [quotes, setQuotes] = useState<Record<string, Quote>>(() =>
    Object.fromEntries(assets.map((a) => [a.symbol, { price: a.price, change: a.change, dir: 0 as const }]))
  )
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    let tick = 0
    const id = window.setInterval(() => {
      tick += 1
      setQuotes((prev) => {
        const next: Record<string, Quote> = {}
        assets.forEach((a) => {
          const cur = prev[a.symbol] ?? { price: a.price, change: a.change, dir: 0 }
          const wobble = (Math.random() - 0.5) * 2 * a.vol * 0.55
          const price = Math.max(a.price * 0.9, cur.price * (1 + wobble))
          const change = a.change + ((price - a.price) / a.price) * 100
          next[a.symbol] = { price, change, dir: wobble >= 0 ? 1 : -1 }
        })
        return next
      })
    }, intervalMs)
    return () => window.clearInterval(id)
  }, [assets, intervalMs])
  return quotes
}

/* ---------- section heading ---------- */
export function SectionHead({
  eyebrow,
  title,
  sub,
  align = 'left',
}: {
  eyebrow: string
  title: string
  sub?: string
  align?: 'left' | 'center'
}) {
  return (
    <Reveal className={`section-head align-${align}`}>
      <p className="eyebrow">
        <span className="dot" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2>{title}</h2>
      {sub && <p className="section-sub">{sub}</p>}
    </Reveal>
  )
}

/* ---------- icons ---------- */
export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    chart: <path d="M3 17l4-5 3 3 4-6 4 5" />,
    code: <path d="M8 6l-4 6 4 6M16 6l4 6-4 6" />,
    shield: <path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3z" />,
    layers: <path d="M12 3l8 4.5-8 4.5-8-4.5L12 3zM4 12l8 4.5 8-4.5M4 16.5L12 21l8-4.5" />,
    lock: <path d="M6 11V8a6 6 0 1112 0v3M5 11h14v9H5z" />,
    pulse: <path d="M3 12h4l2-5 3 10 2-5h7" />,
    key: <path d="M14 7a4 4 0 10-4 4l-6 6v3h3l6-6a4 4 0 001-7z" />,
    snow: <path d="M12 2v20M4 7l16 10M20 7L4 17" />,
    eye: <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z" />,
    bolt: <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" />,
    globe: <path d="M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3.5 3 14.5 0 18-3-3.5-3-14.5 0-18z" />,
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
    sun: <path d="M12 4V2M12 22v-2M4 12H2M22 12h-2M5.6 5.6L4.2 4.2M19.8 19.8l-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4M12 7a5 5 0 100 10 5 5 0 000-10z" />,
    moon: <path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z" />,
    check: <path d="M4 12l5 5L20 6" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    close: <path d="M6 6l12 12M18 6L6 18" />,
  }
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name] ?? paths.chart}
    </svg>
  )
}
