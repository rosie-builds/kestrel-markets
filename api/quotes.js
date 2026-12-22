// Public price feed for the Kestrel concept site.
// Yahoo Finance's chart API is not CORS-friendly from a browser, so the site
// reads it through this serverless function. One batched call per minute.
//
// Primary: Yahoo spark (price, change, intraday series for every instrument).
// Fallback: CNBC's public quote endpoint + CoinGecko for the two tokens CNBC
// does not quote, so a Yahoo rate-limit degrades to real prices without series
// instead of falling all the way back to simulated data.

const YAHOO = {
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

const CNBC = {
  NVDA: 'NVDA',
  AAPL: 'AAPL',
  MSFT: 'MSFT',
  TSLA: 'TSLA',
  ASML: 'ASML.O',
  LVMH: 'MC-FR',
  'EUR/USD': 'EUR=',
  'USD/JPY': 'JPY=',
  'GBP/USD': 'GBP=',
  'AUD/USD': 'AUD=',
  'USD/CHF': 'CHF=',
  'XAU/USD': '@GC.1',
  WTI: '@CL.1',
  BRENT: '@BZ.1',
  NG: '@NG.1',
  COPPER: '@HG.1',
  'BTC/USD': '@BTC.1',
  'ETH/USD': '@ETH.1',
  SPX: '.SPX',
  NDX: '.NDX',
  DAX: '.DAX',
  NKY: '.N225',
  UKX: '.FTSE',
}

const COINGECKO = { 'SOL/USD': 'solana', 'XRP/USD': 'ripple' }

const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'

const list = (v) => {
  if (Array.isArray(v)) return v
  if (typeof v === 'string') {
    try {
      const parsed = JSON.parse(v)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }
  return []
}

const num = (v) => {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null
  if (typeof v !== 'string') return null
  const n = parseFloat(v.replace(/[,%+]/g, ''))
  return Number.isFinite(n) ? n : null
}

async function fromYahoo() {
  const symbols = Object.values(YAHOO)
  const url =
    'https://query1.finance.yahoo.com/v8/finance/spark?symbols=' +
    encodeURIComponent(symbols.join(',')) +
    '&range=1d&interval=5m&includePrePost=false'
  const upstream = await fetch(url, {
    headers: { 'user-agent': UA, accept: 'application/json' },
    signal: AbortSignal.timeout(7000),
  })
  if (!upstream.ok) throw new Error(`yahoo ${upstream.status}`)
  const data = await upstream.json()

  const quotes = {}
  for (const [key, yahoo] of Object.entries(YAHOO)) {
    const row = data?.[yahoo]
    if (!row) continue
    const closes = list(row.close).map(num).filter((v) => v !== null)
    const price = num(row.fulldayPrice) ?? (closes.length ? closes[closes.length - 1] : null)
    if (price === null) continue
    const prev = num(row.previousClose)
    const changePct = num(row.fulldayChangePercent) ?? (prev ? ((price - prev) / prev) * 100 : 0)
    quotes[key] = { price, changePct, prevClose: prev, series: closes.slice(-80) }
  }
  if (Object.keys(quotes).length < 6) throw new Error('yahoo thin')
  return { source: 'Yahoo Finance', quotes }
}

async function fromCnbc() {
  const keys = Object.keys(CNBC)
  const url =
    'https://quote.cnbc.com/quote-html-webservice/restQuote/symbolType/symbol?symbols=' +
    encodeURIComponent(keys.map((k) => CNBC[k]).join('|')) +
    '&requestMethod=itv&noform=1&partnerId=2&fund=1&exthrs=1&output=json&events=1'
  const upstream = await fetch(url, {
    headers: { 'user-agent': UA, accept: 'application/json' },
    signal: AbortSignal.timeout(7000),
  })
  if (!upstream.ok) throw new Error(`cnbc ${upstream.status}`)
  const data = await upstream.json()
  const rows = data?.FormattedQuoteResult?.FormattedQuote
  const listRows = Array.isArray(rows) ? rows : rows ? [rows] : []
  const bySymbol = new Map(listRows.map((r) => [r.symbol, r]))

  const quotes = {}
  for (const key of keys) {
    const row = bySymbol.get(CNBC[key])
    if (!row || String(row.code) !== '0') continue
    const price = num(row.last)
    if (price === null) continue
    const prev = num(row.previous_day_closing)
    const open = num(row.open)
    const changePct = num(row.change_pct) ?? (prev ? ((price - prev) / prev) * 100 : 0)
    // CNBC has no intraday series on this endpoint: keep the two real prints we do have.
    const series = open !== null ? [open, price] : []
    quotes[key] = { price, changePct, prevClose: prev, series }
  }
  return { source: 'CNBC', quotes }
}

async function addCrypto(quotes) {
  const ids = Object.keys(COINGECKO).filter((k) => !quotes[k])
  if (!ids.length) return 'CNBC'
  const url =
    'https://api.coingecko.com/api/v3/simple/price?ids=' +
    encodeURIComponent(ids.map((k) => COINGECKO[k]).join(',')) +
    '&vs_currencies=usd&include_24hr_change=true'
  const upstream = await fetch(url, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(6000) })
  if (!upstream.ok) return 'CNBC'
  const data = await upstream.json()
  let added = 0
  for (const key of ids) {
    const row = data?.[COINGECKO[key]]
    if (!row || typeof row.usd !== 'number') continue
    quotes[key] = { price: row.usd, changePct: row.usd_24h_change ?? 0, prevClose: null, series: [] }
    added++
  }
  return added ? 'CNBC + CoinGecko' : 'CNBC'
}

export default async function handler(req, res) {
  let payload = null
  try {
    payload = await fromYahoo()
  } catch {
    try {
      payload = await fromCnbc()
      payload.source = await addCrypto(payload.quotes)
    } catch {
      payload = null
    }
  }

  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  if (!payload || Object.keys(payload.quotes).length < 6) {
    res.setHeader('Cache-Control', 'no-store')
    res.status(502).send(JSON.stringify({ error: 'price feed unavailable' }))
    return
  }
  res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=120')
  res.status(200).send(JSON.stringify({ source: payload.source, updatedAt: Date.now(), quotes: payload.quotes }))
}
