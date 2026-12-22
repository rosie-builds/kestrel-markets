import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { ASSETS, Candle, candlesFor, sparkFor } from './data'

export type DataStatus = 'loading' | 'live' | 'sim'

export interface Quote {
  price: number
  change: number
  dir: 1 | -1 | 0
  series: number[]
  low?: number | null
  high?: number | null
}

interface MarketValue {
  status: DataStatus
  source: string
  updatedAt: number | null
  quotes: Record<string, Quote>
  refresh: () => void
}

const MarketContext = createContext<MarketValue | null>(null)

/* One poll a minute: enough to feel current, gentle on the public feed. */
const POLL_MS = 60_000

function seedQuotes(): Record<string, Quote> {
  const out: Record<string, Quote> = {}
  for (const a of ASSETS) {
    out[a.symbol] = { price: a.price, change: a.change, dir: 0, series: sparkFor(a, 40) }
  }
  return out
}

export function MarketProvider({ children }: { children: React.ReactNode }) {
  const [quotes, setQuotes] = useState<Record<string, Quote>>(seedQuotes)
  const [status, setStatus] = useState<DataStatus>('loading')
  const [source, setSource] = useState('')
  const [updatedAt, setUpdatedAt] = useState<number | null>(null)
  const lastFetch = useRef(0)
  const inFlight = useRef(false)

  const simulate = useCallback(() => {
    setQuotes((prev) => {
      const next: Record<string, Quote> = {}
      for (const a of ASSETS) {
        const cur = prev[a.symbol] ?? { price: a.price, change: a.change, dir: 0, series: sparkFor(a, 40) }
        const wobble = (Math.random() - 0.5) * 2 * a.vol * 0.6
        const price = Math.max(a.price * 0.85, cur.price * (1 + wobble))
        const change = ((price - a.price) / a.price) * 100
        next[a.symbol] = {
          price,
          change,
          dir: wobble >= 0 ? 1 : -1,
          series: [...cur.series.slice(1), price],
        }
      }
      return next
    })
    setUpdatedAt(Date.now())
  }, [])

  const load = useCallback(async () => {
    if (inFlight.current) return
    inFlight.current = true
    try {
      const res = await fetch('./api/quotes', { headers: { accept: 'application/json' }, cache: 'no-store' })
      if (!res.ok) throw new Error(`status ${res.status}`)
      const json = await res.json()
      const payload = json?.quotes
      if (!payload || typeof payload !== 'object') throw new Error('bad payload')

      const hits = ASSETS.filter((a) => payload[a.symbol] && typeof payload[a.symbol].price === 'number').length
      if (hits < 6) throw new Error('not enough symbols')

      setQuotes((prev) => {
        const next = { ...prev }
        for (const a of ASSETS) {
          const q = payload[a.symbol]
          if (!q || typeof q.price !== 'number') continue
          const before = prev[a.symbol]?.price ?? q.price
          next[a.symbol] = {
            price: q.price,
            change: typeof q.changePct === 'number' ? q.changePct : prev[a.symbol]?.change ?? 0,
            dir: q.price > before ? 1 : q.price < before ? -1 : 0,
            series: Array.isArray(q.series) && q.series.length >= 2 ? q.series : prev[a.symbol]?.series ?? sparkFor(a, 40),
            low: typeof q.low === 'number' ? q.low : prev[a.symbol]?.low ?? null,
            high: typeof q.high === 'number' ? q.high : prev[a.symbol]?.high ?? null,
          }
        }
        return next
      })
      setStatus('live')
      setSource(typeof json.source === 'string' ? json.source : 'Yahoo Finance')
      setUpdatedAt(typeof json.updatedAt === 'number' ? json.updatedAt : Date.now())
      lastFetch.current = Date.now()
    } catch {
      setStatus('sim')
      setSource('')
      simulate()
    } finally {
      inFlight.current = false
    }
  }, [simulate])

  useEffect(() => {
    load()
    const id = window.setInterval(load, POLL_MS)
    const onVisible = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastFetch.current > POLL_MS - 5_000) load()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [load])

  const value = useMemo<MarketValue>(
    () => ({ status, source, updatedAt, quotes, refresh: load }),
    [status, source, updatedAt, quotes, load]
  )
  return <MarketContext.Provider value={value}>{children}</MarketContext.Provider>
}

export function useMarket(): MarketValue {
  const ctx = useContext(MarketContext)
  if (!ctx) throw new Error('useMarket must be used inside MarketProvider')
  return ctx
}

/* ---------- candles from the same feed, with a local fallback ---------- */
export interface CandleSet {
  candles: Candle[] | null
  live: boolean
  loading: boolean
}

export function useCandles(symbol: string, tf: number, base: number, vol: number): CandleSet {
  const { updatedAt, status } = useMarket()
  const [state, setState] = useState<CandleSet>({ candles: null, live: false, loading: true })
  const minute = updatedAt ? Math.floor(updatedAt / POLL_MS) : 0

  useEffect(() => {
    let alive = true
    const ctrl = new AbortController()
    setState((s) => ({ ...s, loading: true }))
    fetch(`./api/candles?symbol=${encodeURIComponent(symbol)}&tf=${tf}`, { signal: ctrl.signal, cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((json) => {
        const list: Candle[] = Array.isArray(json?.candles)
          ? json.candles.filter((c: any) => c && [c.o, c.h, c.l, c.c].every((v: any) => typeof v === 'number'))
          : []
        if (!alive) return
        if (list.length < 8) throw new Error('short series')
        setState({ candles: list, live: true, loading: false })
      })
      .catch(() => {
        if (!alive) return
        setState({ candles: null, live: false, loading: false })
      })
    return () => {
      alive = false
      ctrl.abort()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbol, tf, minute])

  // Simulated fallback keeps the chart alive when the feed is unreachable.
  const fallback = useMemo(
    () => candlesFor(41 + tf * 17, base, vol * (0.4 + tf * 0.08), 60, 0.0008),
    [tf, base, vol]
  )
  if (state.live && state.candles) return state
  return { candles: fallback, live: false, loading: state.loading && status === 'loading' }
}
