import { useState } from 'react'
import { ASSETS, fmtPct, fmtPrice } from '../data'
import { useI18n } from '../i18n'
import { useCandles, useMarket } from '../market'
import { CandleChart, Icon, SectionHead } from '../ui'

const btc = ASSETS.find((a) => a.symbol === 'BTC/USD')!
const watch = [ASSETS[16], ASSETS[17], ASSETS[0], ASSETS[6], ASSETS[11], ASSETS[21]]

interface Pos {
  id: number
  symbol: string
  side: 'buy' | 'sell'
  size: number
  entry: number
}

export function Platform() {
  const { t, lang } = useI18n()
  const { quotes, status, source, updatedAt } = useMarket()
  const [tf, setTf] = useState(3)
  const [mode, setMode] = useState<'candles' | 'line'>('candles')
  const [side, setSide] = useState<'buy' | 'sell'>('buy')
  const [size, setSize] = useState('0.50')
  const [positions, setPositions] = useState<Pos[]>([])
  const [toast, setToast] = useState(false)

  const q = quotes['BTC/USD']
  const up = q.change >= 0
  const { candles, live: candlesLive } = useCandles('BTC-USD', tf, q.price, btc.vol)
  const data = candles ?? []
  const last = data[data.length - 1]
  const time = updatedAt
    ? new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date(updatedAt))
    : ''

  const place = () => {
    const n = Number(size) || 0
    if (n <= 0) return
    const entry = q.price * (side === 'buy' ? 1.0006 : 0.9994)
    setPositions((p) => [...p, { id: Date.now(), symbol: btc.symbol, side, size: n, entry }])
    setToast(true)
    window.setTimeout(() => setToast(false), 2800)
  }

  const mark = q.price
  const pnlOf = (p: Pos) => {
    const diff = p.side === 'buy' ? mark - p.entry : p.entry - mark
    return (diff / p.entry) * p.size * p.entry
  }

  const feedLive = status === 'live' && candlesLive

  return (
    <section className="section platform-section" id="platform">
      <div className="container">
        <SectionHead eyebrow={t.platform.eyebrow} title={t.platform.h2} sub={t.platform.sub} />

        <div className="terminal-shell">
          <div className="terminal-topbar">
            <div className="ttb-left">
              <span className="ttb-mark" aria-hidden="true" />
              <span className="ttb-name">Kestrel Terminal</span>
              <span className="ttb-sep" aria-hidden="true" />
              <span className="ttb-sym">{btc.symbol}</span>
              <span className={`ttb-chg ${up ? 'pos' : 'neg'}`}>{fmtPct(q.change)}</span>
            </div>
            <div className="ttb-right">
              <span className="chip">{t.platform.badge}</span>
              {status === 'live' ? (
                <span className="chip chip-live" title={`${t.strip.source}: ${source}`}>
                  {t.strip.liveShort} · {source} · {time}
                </span>
              ) : (
                <span className="chip chip-sim" title={t.strip.offline}>
                  {t.strip.simShort}
                </span>
              )}
            </div>
          </div>

          <div className="terminal-grid">
            <aside className="panel watchlist">
              <div className="panel-head">
                <span>{t.platform.watchlist}</span>
                <Icon name="eye" size={14} />
              </div>
              <ul>
                {watch.map((a) => {
                  const qq = quotes[a.symbol]
                  const pos = qq.change >= 0
                  return (
                    <li key={a.symbol} className={a.symbol === btc.symbol ? 'on' : ''}>
                      <span className="wl-sym">{a.symbol}</span>
                      <span className="wl-price">{fmtPrice(qq.price, a.digits)}</span>
                      <span className={`wl-chg ${pos ? 'pos' : 'neg'}`}>{fmtPct(qq.change)}</span>
                    </li>
                  )
                })}
              </ul>
            </aside>

            <div className="panel chart-panel">
              <div className="panel-head chart-head">
                <span>
                  {t.platform.chart} <span className="muted">· {btc.symbol}</span>
                </span>
                <div className="chart-controls">
                  <div className="type-toggle" role="group" aria-label={t.platform.chartType.label}>
                    <button
                      className={mode === 'candles' ? 'on' : ''}
                      onClick={() => setMode('candles')}
                      aria-pressed={mode === 'candles'}
                    >
                      {t.platform.chartType.candles}
                    </button>
                    <button
                      className={mode === 'line' ? 'on' : ''}
                      onClick={() => setMode('line')}
                      aria-pressed={mode === 'line'}
                    >
                      {t.platform.chartType.line}
                    </button>
                  </div>
                  <div className="tf-row" role="group" aria-label="Timeframe">
                    {t.platform.tf.map((label, i) => (
                      <button key={label} className={tf === i ? 'on' : ''} onClick={() => setTf(i)}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="chart-price">
                <span className="cp-value">${fmtPrice(q.price, 0)}</span>
                <span className={`cp-chg ${up ? 'pos' : 'neg'}`}>{fmtPct(q.change)}</span>
                {last && (
                  <span className="cp-meta">
                    O {fmtPrice(last.o, 0)} · H {fmtPrice(last.h, 0)} · L {fmtPrice(last.l, 0)}
                  </span>
                )}
              </div>
              <div className="chart-canvas">
                <CandleChart data={data} width={760} height={300} animateKey={`p-${tf}-${mode}`} type={mode} />
              </div>
              <div className="chart-legend">
                <span>
                  <i className="dot-accent" />
                  MA 9
                </span>
                <span>
                  <i className="dot-up" />
                  Up
                </span>
                <span>
                  <i className="dot-down" />
                  Down
                </span>
                <span className={candlesLive ? 'legend-live' : 'muted'}>
                  {candlesLive
                    ? `${t.strip.source}: ${source} · ${t.strip.updated} ${time}`
                    : t.platform.chartSim}
                </span>
              </div>
            </div>

            <aside className="panel ticket">
              <div className="panel-head">
                <span>{t.platform.ticket}</span>
                <span className="chip chip-quiet">SIM</span>
              </div>
              <div className="side-seg" role="group">
                <button className={side === 'buy' ? 'on buy' : ''} onClick={() => setSide('buy')}>
                  {t.platform.buy}
                </button>
                <button className={side === 'sell' ? 'on sell' : ''} onClick={() => setSide('sell')}>
                  {t.platform.sell}
                </button>
              </div>
              <label className="field">
                <span>{t.platform.orderType}</span>
                <div className="order-type">
                  <button className="on">{t.platform.market}</button>
                  <button>{t.platform.limit}</button>
                </div>
              </label>
              <label className="field">
                <span>{t.platform.amount}</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  aria-label={t.platform.amount}
                />
              </label>
              <div className="ticket-rows">
                <div>
                  <span>{t.platform.estimated}</span>
                  <strong>${fmtPrice(mark, 2)}</strong>
                </div>
                <div>
                  <span>{t.platform.fee}</span>
                  <strong>${(Number(size) * 0.9).toFixed(2)}</strong>
                </div>
              </div>
              <button className={`btn place-btn ${side}`} onClick={place}>
                {t.platform.place}
              </button>
              <p className="ticket-note">{t.platform.fillToast}</p>
            </aside>
          </div>

          <div className="panel positions">
            <div className="panel-head">
              <span>
                {t.platform.positions} <span className="muted">({positions.length})</span>
              </span>
              {positions.length > 0 && (
                <button className="text-btn" onClick={() => setPositions([])}>
                  {t.platform.clear}
                </button>
              )}
            </div>
            {positions.length === 0 ? (
              <p className="empty">{t.platform.empty}</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>{t.platform.cols.symbol}</th>
                      <th>{t.platform.cols.side}</th>
                      <th>{t.platform.cols.size}</th>
                      <th>{t.platform.cols.entry}</th>
                      <th>{t.platform.cols.mark}</th>
                      <th>{t.platform.cols.pnl}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {positions.map((p) => {
                      const pnl = pnlOf(p)
                      return (
                        <tr key={p.id}>
                          <td className="mono">{p.symbol}</td>
                          <td className={p.side === 'buy' ? 'pos' : 'neg'}>
                            {p.side === 'buy' ? t.platform.buy : t.platform.sell}
                          </td>
                          <td className="mono">{p.size.toFixed(2)}</td>
                          <td className="mono">{fmtPrice(p.entry, 2)}</td>
                          <td className="mono">{fmtPrice(mark, 2)}</td>
                          <td className={`mono ${pnl >= 0 ? 'pos' : 'neg'}`}>
                            {pnl >= 0 ? '+' : '−'}${Math.abs(pnl).toFixed(2)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
        <p className="foot-note">{feedLive ? t.platform.noteLive : t.platform.note}</p>
      </div>
      {toast && <div className="toast">{t.platform.fillToast}</div>}
    </section>
  )
}
