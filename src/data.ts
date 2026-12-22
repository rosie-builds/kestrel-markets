export type AssetClass = 'equities' | 'fx' | 'commodities' | 'crypto' | 'indices'

export interface Asset {
  symbol: string
  name: string
  nameAr: string
  cls: AssetClass
  price: number
  digits: number
  spread: string
  change: number
  vol: number
  seed: number
}

export const ASSETS: Asset[] = [
  { symbol: 'NVDA', name: 'NVIDIA Corp', nameAr: 'إنفيديا', cls: 'equities', price: 187.42, digits: 2, spread: '$0.01', change: 1.84, vol: 0.0075, seed: 11 },
  { symbol: 'AAPL', name: 'Apple Inc', nameAr: 'آبل', cls: 'equities', price: 268.1, digits: 2, spread: '$0.01', change: 0.62, vol: 0.0045, seed: 12 },
  { symbol: 'MSFT', name: 'Microsoft Corp', nameAr: 'مايكروسوفت', cls: 'equities', price: 512.36, digits: 2, spread: '$0.02', change: -0.41, vol: 0.004, seed: 13 },
  { symbol: 'TSLA', name: 'Tesla Inc', nameAr: 'تسلا', cls: 'equities', price: 421.08, digits: 2, spread: '$0.02', change: 2.36, vol: 0.011, seed: 14 },
  { symbol: 'ASML', name: 'ASML Holding', nameAr: 'إيه إس إم إل', cls: 'equities', price: 812.55, digits: 2, spread: '$0.03', change: -1.12, vol: 0.006, seed: 15 },
  { symbol: 'LVMH', name: 'LVMH SE', nameAr: 'إل في إم إتش', cls: 'equities', price: 621.3, digits: 2, spread: '$0.04', change: 0.28, vol: 0.005, seed: 16 },

  { symbol: 'EUR/USD', name: 'Euro / US Dollar', nameAr: 'يورو / دولار', cls: 'fx', price: 1.0842, digits: 4, spread: '0.4 pip', change: -0.12, vol: 0.0012, seed: 21 },
  { symbol: 'USD/JPY', name: 'US Dollar / Yen', nameAr: 'دولار / ين', cls: 'fx', price: 152.36, digits: 2, spread: '0.6 pip', change: 0.34, vol: 0.0016, seed: 22 },
  { symbol: 'GBP/USD', name: 'Sterling / US Dollar', nameAr: 'إسترليني / دولار', cls: 'fx', price: 1.2718, digits: 4, spread: '0.7 pip', change: 0.09, vol: 0.0014, seed: 23 },
  { symbol: 'AUD/USD', name: 'Aussie / US Dollar', nameAr: 'أسترالي / دولار', cls: 'fx', price: 0.6584, digits: 4, spread: '0.8 pip', change: -0.26, vol: 0.0018, seed: 24 },
  { symbol: 'USD/CHF', name: 'US Dollar / Franc', nameAr: 'دولار / فرنك', cls: 'fx', price: 0.8842, digits: 4, spread: '0.9 pip', change: 0.15, vol: 0.0013, seed: 25 },

  { symbol: 'XAU/USD', name: 'Gold spot', nameAr: 'الذهب الفوري', cls: 'commodities', price: 2418.6, digits: 2, spread: '$0.24', change: 0.78, vol: 0.005, seed: 31 },
  { symbol: 'WTI', name: 'Crude oil, front month', nameAr: 'خام غرب تكساس', cls: 'commodities', price: 78.42, digits: 2, spread: '$0.02', change: -1.34, vol: 0.009, seed: 32 },
  { symbol: 'BRENT', name: 'Brent crude', nameAr: 'خام برنت', cls: 'commodities', price: 82.15, digits: 2, spread: '$0.02', change: -1.08, vol: 0.0085, seed: 33 },
  { symbol: 'NG', name: 'Natural gas', nameAr: 'غاز طبيعي', cls: 'commodities', price: 3.128, digits: 3, spread: '$0.004', change: 3.42, vol: 0.018, seed: 34 },
  { symbol: 'COPPER', name: 'Copper, front month', nameAr: 'نحاس', cls: 'commodities', price: 4.382, digits: 3, spread: '$0.006', change: 0.52, vol: 0.01, seed: 35 },

  { symbol: 'BTC/USD', name: 'Bitcoin', nameAr: 'بيتكوين', cls: 'crypto', price: 96420, digits: 0, spread: '$4.20', change: 2.14, vol: 0.012, seed: 41 },
  { symbol: 'ETH/USD', name: 'Ethereum', nameAr: 'إيثيريوم', cls: 'crypto', price: 3412.8, digits: 2, spread: '$0.85', change: 1.42, vol: 0.014, seed: 42 },
  { symbol: 'SOL/USD', name: 'Solana', nameAr: 'سولانا', cls: 'crypto', price: 198.4, digits: 2, spread: '$0.12', change: -2.06, vol: 0.021, seed: 43 },
  { symbol: 'XRP/USD', name: 'XRP', nameAr: 'ريبل', cls: 'crypto', price: 2.312, digits: 3, spread: '$0.002', change: 4.28, vol: 0.023, seed: 44 },

  { symbol: 'SPX', name: 'S&P 500 index', nameAr: 'ستاندرد آند بورز 500', cls: 'indices', price: 6218.4, digits: 1, spread: '0.4 pt', change: 0.66, vol: 0.0035, seed: 51 },
  { symbol: 'NDX', name: 'Nasdaq 100 index', nameAr: 'ناسداك 100', cls: 'indices', price: 22860.2, digits: 1, spread: '0.9 pt', change: 0.94, vol: 0.0042, seed: 52 },
  { symbol: 'DAX', name: 'DAX 40 index', nameAr: 'داكس 40', cls: 'indices', price: 20412.6, digits: 1, spread: '0.6 pt', change: -0.31, vol: 0.0038, seed: 53 },
  { symbol: 'NKY', name: 'Nikkei 225 index', nameAr: 'نيكاي 225', cls: 'indices', price: 41280.4, digits: 1, spread: '1.2 pt', change: 0.48, vol: 0.004, seed: 54 },
  { symbol: 'UKX', name: 'FTSE 100 index', nameAr: 'فوتسي 100', cls: 'indices', price: 8742.1, digits: 1, spread: '0.5 pt', change: 0.12, vol: 0.0032, seed: 55 },
]

export const CLASS_ORDER: AssetClass[] = ['equities', 'fx', 'commodities', 'crypto', 'indices']

export function mulberry32(seed: number) {
  let a = seed >>> 0
  return function () {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function gauss(rand: () => number) {
  let u = 0
  let v = 0
  while (u === 0) u = rand()
  while (v === 0) v = rand()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

export function walk(seed: number, n: number, vol: number, drift = 0.0004): number[] {
  const rand = mulberry32(seed)
  const out: number[] = [100]
  for (let i = 1; i < n; i++) {
    const step = gauss(rand) * vol + drift
    out.push(out[i - 1] * (1 + step))
  }
  return out
}

export function sparkFor(asset: Asset, n = 36): number[] {
  const raw = walk(asset.seed * 7 + 3, n, asset.vol * 0.55, asset.change > 0 ? 0.0016 : -0.0014)
  const first = raw[0]
  return raw.map((v) => asset.price * (0.985 + (v / first - 1) * 1.1 + (asset.change / 100) * 0.4))
}

export interface Candle {
  o: number
  h: number
  l: number
  c: number
  v: number
}

export function candlesFor(seed: number, base: number, vol: number, n = 64, drift = 0.0005): Candle[] {
  const rand = mulberry32(seed)
  const out: Candle[] = []
  let price = base * 0.965
  for (let i = 0; i < n; i++) {
    const o = price
    const move = gauss(rand) * vol
    const c = o * (1 + move + drift)
    const h = Math.max(o, c) * (1 + Math.abs(gauss(rand)) * vol * 0.6)
    const l = Math.min(o, c) * (1 - Math.abs(gauss(rand)) * vol * 0.6)
    out.push({ o, h, l, c, v: 0.3 + rand() * 0.7 })
    price = c
  }
  return out
}

export function fmtPrice(n: number, digits: number): string {
  return n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })
}

export function fmtPct(n: number): string {
  const s = Math.abs(n).toFixed(2)
  return `${n >= 0 ? '+' : '−'}${s}%`
}

export function fmtCompact(n: number): string {
  return n.toLocaleString('en-US')
}
