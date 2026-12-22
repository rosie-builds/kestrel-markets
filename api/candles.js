// OHLC series for the terminal chart, proxied from Yahoo Finance.
// tf is the timeframe index used by the site: 0=1m 1=5m 2=15m 3=1H 4=4H 5=1D
const MAP = {
  NVDA: 'NVDA',
  AAPL: 'AAPL',
  MSFT: 'MSFT',
  TSLA: 'TSLA',
  ASML: 'ASML.AS',
  LVMH: 'MC.PA',
  'EUR/USD': 'EURUSD=X',
  'USD/JPY': 'JPY=X',
  'GBP/USD': 'GBPUSD=X',
  'AUD/USD': 'AUDUSD=X',
  'USD/CHF': 'CHF=X',
  'XAU/USD': 'GC=F',
  WTI: 'CL=F',
  BRENT: 'BZ=F',
  NG: 'NG=F',
  COPPER: 'HG=F',
  'BTC/USD': 'BTC-USD',
  'ETH/USD': 'ETH-USD',
  'SOL/USD': 'SOL-USD',
  'XRP/USD': 'XRP-USD',
  SPX: '^GSPC',
  NDX: '^NDX',
  DAX: '^GDAXI',
  NKY: '^N225',
  UKX: '^FTSE',
}

const TIMEFRAMES = {
  0: { range: '1d', interval: '1m' },
  1: { range: '5d', interval: '5m' },
  2: { range: '5d', interval: '15m' },
  3: { range: '1mo', interval: '60m' },
  4: { range: '3mo', interval: '60m', group: 4 },
  5: { range: '2y', interval: '1d' },
}

const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'

const num = (v) => {
  const n = typeof v === 'number' ? v : parseFloat(v)
  return Number.isFinite(n) ? n : null
}

function aggregate(bars, size) {
  if (size <= 1) return bars
  const out = []
  for (let i = 0; i < bars.length; i += size) {
    const chunk = bars.slice(i, i + size)
    if (!chunk.length) continue
    out.push({
      t: chunk[0].t,
      o: chunk[0].o,
      c: chunk[chunk.length - 1].c,
      h: Math.max(...chunk.map((b) => b.h)),
      l: Math.min(...chunk.map((b) => b.l)),
      v: chunk.reduce((s, b) => s + b.v, 0),
    })
  }
  return out
}

export default async function handler(req, res) {
  const symbol = String(req.query.symbol || 'BTC-USD')
  const tf = Number(req.query.tf ?? 3)
  const yahoo = MAP[symbol] || symbol.replace('/', '-')
  const cfg = TIMEFRAMES[tf] || TIMEFRAMES[3]

  const url =
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahoo)}` +
    `?range=${cfg.range}&interval=${cfg.interval}&includePrePost=false`

  try {
    const upstream = await fetch(url, {
      headers: { 'user-agent': UA, accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    })
    if (!upstream.ok) throw new Error(`upstream ${upstream.status}`)
    const data = await upstream.json()
    const result = data?.chart?.result?.[0]
    if (!result) throw new Error('no result')

    const ts = result.timestamp || []
    const q = result.indicators?.quote?.[0] || {}
    let bars = []
    for (let i = 0; i < ts.length; i++) {
      const o = num(q.open?.[i])
      const h = num(q.high?.[i])
      const l = num(q.low?.[i])
      const c = num(q.close?.[i])
      if (o === null || h === null || l === null || c === null) continue
      bars.push({ t: ts[i] * 1000, o, h, l, c, v: num(q.volume?.[i]) ?? 0 })
    }
    if (bars.length < 8) throw new Error('short series')
    bars = aggregate(bars, cfg.group || 1).slice(-90)

    const meta = result.meta || {}
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=120')
    res.status(200).send(
      JSON.stringify({
        symbol,
        source: 'Yahoo Finance',
        updatedAt: Date.now(),
        price: num(meta.regularMarketPrice),
        prevClose: num(meta.chartPreviousClose) ?? num(meta.previousClose),
        candles: bars,
      })
    )
  } catch (err) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    res.status(502).send(
      JSON.stringify({ error: 'candles unavailable', detail: String((err && err.message) || err) })
    )
  }
}
