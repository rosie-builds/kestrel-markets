import { useEffect, useMemo, useRef, useState } from 'react'
import { Candle } from './data'
import { useI18n } from './i18n'
import { useMarket } from './market'

/* ---------- monotone cubic smoothing ---------- */
export function smoothPath(points: [number, number][], tension = 0.9): string {
  const n = points.length
  if (n === 0) return ''
  if (n === 1) return `M${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`
  if (n === 2) {
    return `M${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)} L${points[1][0].toFixed(2)} ${points[1][1].toFixed(2)}`
  }
  const dx: number[] = []
  const slope: number[] = []
  for (let i = 0; i < n - 1; i++) {
    dx[i] = points[i + 1][0] - points[i][0]
    slope[i] = dx[i] === 0 ? 0 : (points[i + 1][1] - points[i][1]) / dx[i]
  }
  const m: number[] = new Array(n)
  m[0] = slope[0]
  m[n - 1] = slope[n - 2]
  for (let i = 1; i < n - 1; i++) {
    if (slope[i - 1] * slope[i] <= 0) {
      m[i] = 0
    } else {
      const w1 = 2 * dx[i] + dx[i - 1]
      const w2 = dx[i] + 2 * dx[i - 1]
      m[i] = (w1 + w2) / (w1 / slope[i - 1] + w2 / slope[i])
    }
  }
  let d = `M${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = points[i]
    const [x1, y1] = points[i + 1]
    const c1x = x0 + (dx[i] / 3) * tension
    const c1y = y0 + (m[i] * dx[i] * tension) / 3
    const c2x = x1 - (dx[i] / 3) * tension
    const c2y = y1 - (m[i + 1] * dx[i] * tension) / 3
    d += ` C${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${x1.toFixed(2)} ${y1.toFixed(2)}`
  }
  return d
}

function toPoints(values: number[], width: number, height: number, pad = 3): [number, number][] {
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const usable = height - pad * 2
  return values.map((v, i) => [
    values.length > 1 ? (i / (values.length - 1)) * width : width / 2,
    height - pad - ((v - min) / span) * usable,
  ])
}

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
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && run()), {
      threshold: 0.4,
    })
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

/* ---------- sparkline (smooth, gradient, animated on update) ---------- */
export function Sparkline({
  values,
  positive = true,
  width = 132,
  height = 40,
  animate = true,
  id,
  strokeWidth = 1.7,
}: {
  values: number[]
  positive?: boolean
  width?: number
  height?: number
  animate?: boolean
  id: string
  strokeWidth?: number
}) {
  const safe = values.length > 1 ? values : [values[0] ?? 0, values[0] ?? 0]
  const { line, area, last } = useMemo(() => {
    const pts = toPoints(safe, width, height, 3)
    const d = smoothPath(pts)
    const first = pts[0]
    const end = pts[pts.length - 1]
    return {
      line: d,
      area: `${d} L${end[0].toFixed(2)} ${height} L${first[0].toFixed(2)} ${height} Z`,
      last: end,
    }
  }, [safe, width, height])

  const stroke = positive ? 'var(--pos)' : 'var(--neg)'
  return (
    <svg
      className={`spark ${animate ? 'spark-anim' : ''}`}
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`sg-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.3" />
          <stop offset="70%" stopColor={stroke} stopOpacity="0.06" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#sg-${id})`} className="spark-area" />
      <path
        d={line}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
        className="spark-line"
      />
      <circle cx={last[0]} cy={last[1]} r="1.9" fill={stroke} className="spark-dot" />
    </svg>
  )
}

/* ---------- day range bar (when the feed has no intraday series) ---------- */
export function DayRange({
  low,
  high,
  price,
  positive = true,
  width = 230,
  height = 48,
}: {
  low: number
  high: number
  price: number
  positive?: boolean
  width?: number
  height?: number
}) {
  const span = high - low || Math.abs(high) * 0.01 || 1
  const pos = Math.min(1, Math.max(0, (price - low) / span))
  const padX = 10
  const y = height / 2 - 4
  const x = padX + pos * (width - padX * 2)
  const stroke = positive ? 'var(--pos)' : 'var(--neg)'
  return (
    <svg className="dayrange" viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true">
      <line x1={padX} x2={width - padX} y1={y} y2={y} className="dr-track" />
      <line x1={padX} x2={x} y1={y} y2={y} className="dr-fill" stroke={stroke} />
      <circle cx={x} cy={y} r="3.4" fill={stroke} />
      <circle cx={x} cy={y} r="7" fill={stroke} opacity="0.15" />
    </svg>
  )
}

/* ---------- smooth area chart (hero) ---------- */
export function AreaChart({
  values,
  width = 560,
  height = 210,
  positive = true,
  id,
  grid = 4,
}: {
  values: number[]
  width?: number
  height?: number
  positive?: boolean
  id: string
  grid?: number
}) {
  const safe = values.length > 1 ? values : [values[0] ?? 0, values[0] ?? 0]
  const { line, area, last, levels } = useMemo(() => {
    const pts = toPoints(safe, width - 4, height - 18, 10)
    const d = smoothPath(pts)
    const first = pts[0]
    const end = pts[pts.length - 1]
    const min = Math.min(...safe)
    const max = Math.max(...safe)
    const lv = Array.from({ length: grid + 1 }, (_, i) => {
      const t = i / grid
      return { y: 10 + t * (height - 28), value: max - t * (max - min) }
    })
    return {
      line: d,
      area: `${d} L${end[0].toFixed(2)} ${height} L${first[0].toFixed(2)} ${height} Z`,
      last: end,
      levels: lv,
    }
  }, [safe, width, height, grid])

  const stroke = positive ? 'var(--pos)' : 'var(--neg)'
  return (
    <svg className="areachart" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label="Price chart">
      <defs>
        <linearGradient id={`ag-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.34" />
          <stop offset="55%" stopColor={stroke} stopOpacity="0.12" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`al-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.75" />
          <stop offset="100%" stopColor={stroke} stopOpacity="1" />
        </linearGradient>
      </defs>
      {levels.map((l, i) => (
        <line key={i} x1="0" x2={width} y1={l.y} y2={l.y} className="chart-grid-soft" />
      ))}
      <path d={area} fill={`url(#ag-${id})`} className="area-fill" />
      <path d={line} fill="none" stroke={`url(#al-${id})`} strokeWidth="2" strokeLinecap="round" className="area-line" />
      <circle cx={last[0]} cy={last[1]} r="3" fill={stroke} className="area-dot" />
      <circle cx={last[0]} cy={last[1]} r="7" fill={stroke} opacity="0.16" className="area-halo" />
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
  type = 'candles',
}: {
  data: Candle[]
  width?: number
  height?: number
  animateKey?: string
  showVolume?: boolean
  label?: boolean
  type?: 'candles' | 'line'
}) {
  const padTop = 12
  const padBottom = showVolume ? 46 : 20
  const padRight = label ? 56 : 8
  const plotH = height - padTop - padBottom
  const plotW = width - padRight

  const min = Math.min(...data.map((d) => d.l))
  const max = Math.max(...data.map((d) => d.h))
  const span = max - min || 1
  const step = plotW / data.length
  const bodyW = Math.max(1.5, Math.min(9, step * 0.58))

  const y = (v: number) => padTop + (1 - (v - min) / span) * plotH
  const volMax = Math.max(...data.map((d) => d.v))

  const closes = data.map((d, i) => [i * step + step / 2, y(d.c)] as [number, number])
  const closePath = smoothPath(closes)

  const ma = data.map((d, i) => {
    const from = Math.max(0, i - 8)
    const slice = data.slice(from, i + 1)
    const avg = slice.reduce((s, k) => s + k.c, 0) / slice.length
    return [i * step + step / 2, y(avg)] as [number, number]
  })
  const maPath = smoothPath(ma)

  const gridLines = [0, 0.25, 0.5, 0.75, 1]
  const last = data[data.length - 1]
  const up = last.c >= last.o

  return (
    <svg
      key={animateKey}
      className={`candlechart ${type === 'line' ? 'is-line' : ''} ${up ? 'up' : 'down'}`}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      role="img"
      aria-label="Price chart"
    >
      <defs>
        <linearGradient id="cc-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--pos)" stopOpacity="0.26" />
          <stop offset="100%" stopColor="var(--pos)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="cc-vol" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.42" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {gridLines.map((g) => (
        <line key={g} x1="0" x2={plotW} y1={padTop + g * plotH} y2={padTop + g * plotH} className="chart-grid" />
      ))}
      {label &&
        gridLines.map((g) => (
          <text key={`t${g}`} x={plotW + 10} y={padTop + g * plotH + 3.5} className="chart-axis">
            {(max - g * span).toLocaleString('en-US', { maximumFractionDigits: min < 10 ? 4 : 1 })}
          </text>
        ))}

      {type === 'line' ? (
        <>
          <path d={`${closePath} L${plotW} ${padTop + plotH} L0 ${padTop + plotH} Z`} fill="url(#cc-area)" />
          <path d={closePath} fill="none" className="close-line" strokeWidth="2" strokeLinecap="round" />
        </>
      ) : (
        data.map((d, i) => {
          const x = i * step + step / 2
          const rising = d.c >= d.o
          const top = y(Math.max(d.o, d.c))
          const bot = y(Math.min(d.o, d.c))
          return (
            <g key={i} className={`candle ${rising ? 'candle-up' : 'candle-down'}`} style={{ animationDelay: `${Math.min(i, 40) * 7}ms` }}>
              <line x1={x} x2={x} y1={y(d.h)} y2={y(d.l)} strokeWidth="1" className="candle-wick" />
              <rect x={x - bodyW / 2} y={top} width={bodyW} height={Math.max(1.4, bot - top)} rx={Math.min(2, bodyW / 2)} />
              {showVolume && (
                <rect
                  className="candle-vol"
                  x={x - bodyW / 2}
                  y={height - 8 - (d.v / volMax) * 28}
                  width={bodyW}
                  height={Math.max(1, (d.v / volMax) * 28)}
                  rx={Math.min(1.6, bodyW / 2)}
                />
              )}
            </g>
          )
        })
      )}

      {showVolume &&
        type === 'line' &&
        data.map((d, i) => {
          const x = i * step + step / 2
          return (
            <rect
              key={`v${i}`}
              className="candle-vol"
              x={x - bodyW / 2}
              y={height - 8 - (d.v / volMax) * 28}
              width={bodyW}
              height={Math.max(1, (d.v / volMax) * 28)}
              rx={Math.min(1.6, bodyW / 2)}
            />
          )
        })}

      <path d={maPath} className="ma-line" fill="none" strokeWidth="1.5" strokeLinecap="round" />

      <line x1="0" x2={plotW} y1={y(last.c)} y2={y(last.c)} className={`last-line ${up ? 'up' : 'down'}`} />
      {label && (
        <g className={`last-tag ${up ? 'up' : 'down'}`}>
          <rect x={plotW + 4} y={y(last.c) - 9} width={padRight - 8} height={18} rx="4" />
          <text x={plotW + 9} y={y(last.c) + 3.6} className="last-tag-text">
            {last.c.toLocaleString('en-US', { maximumFractionDigits: min < 10 ? 4 : 1 })}
          </text>
        </g>
      )}
    </svg>
  )
}

/* ---------- data provenance badge ---------- */
export function DataBadge({ compact = false }: { compact?: boolean }) {
  const { t, lang } = useI18n()
  const { status, source, updatedAt } = useMarket()
  const time = updatedAt
    ? new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(new Date(updatedAt))
    : ''

  if (status === 'live') {
    return (
      <span className={`data-badge live`} title={`${t.strip.source}: ${source} · ${t.strip.updated} ${time}`}>
        <i className="live-dot" aria-hidden="true" />
        <b>{t.strip.live}</b>
        {!compact && <span className="db-meta">{source} · {t.strip.updated} {time}</span>}
      </span>
    )
  }
  return (
    <span className={`data-badge sim`} title={t.strip.offline}>
      <i className="sim-dot" aria-hidden="true" />
      <b>{t.strip.simulated}</b>
      {!compact && <span className="db-meta">{t.strip.offline}</span>}
    </span>
  )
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
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] ?? paths.chart}
    </svg>
  )
}
