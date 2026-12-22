import { useMemo, useState } from 'react'
import { ASSETS, candlesFor, fmtPct, fmtPrice } from '../data'
import { useI18n } from '../i18n'
import { CandleChart, Icon, SectionHead, useLiveQuotes } from '../ui'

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
  const quotes = useLiveQuotes()
  const [tf, setTf] = useState(3)
  const [side, setSide] = useState<'buy' | 'sell'>('buy')
  const [size, setSize] = useState('0.50')
  const [positions, setPositions] = useState<Pos[]>([])
  const [toast, setToast] = useState(false)

  const data = useMemo(() => candlesFor(41 + tf * 17, btc.price, btc.vol * (0.4 + tf * 0.08), 60, 0.0008), [tf])
  const q = quotes['BTC/USD']
  const up = q.change >= 0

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
              <span className="chip chip-quiet">{t.strip.simulated}</span>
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
                <div className="tf-row" role="group" aria-label="Timeframe">
                  {t.platform.tf.map((label, i) => (
                    <button key={label} className={tf === i ? 'on' : ''} onClick={() => setTf(i)}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="chart-price">
                <span className="cp-value">${fmtPrice(q.price, 0)}</span>
                <span className={`cp-chg ${up ? 'pos' : 'neg'}`}>{fmtPct(q.change)}</span>
                <span className="cp-meta">O {fmtPrice(data[data.length - 1].o, 0)} · H {fmtPrice(data[data.length - 1].h, 0)} · L {fmtPrice(data[data.length - 1].l, 0)}</span>
              </div>
              <div className="chart-canvas">
                <CandleChart data={data} width={760} height={300} animateKey={`p-${tf}`} />
              </div>
              <div className="chart-legend">
                <span><i className="dot-accent" />MA 9</span>
                <span><i className="dot-up" />Up</span>
                <span><i className="dot-down" />Down</span>
                <span className="muted">Vol · {lang === 'ar' ? 'محاكاة' : 'simulated'}</span>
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
                          <td className={p.side === 'buy' ? 'pos' : 'neg'}>{p.side === 'buy' ? t.platform.buy : t.platform.sell}</td>
                          <td className="mono">{p.size.toFixed(2)}</td>
                          <td className="mono">{fmtPrice(p.entry, 2)}</td>
                          <td className="mono">{fmtPrice(mark, 2)}</td>
                          <td className={`mono ${pnl >= 0 ? 'pos' : 'neg'}`}>{pnl >= 0 ? '+' : '−'}${Math.abs(pnl).toFixed(2)}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
        <p className="foot-note">{t.platform.note}</p>
      </div>
      {toast && <div className="toast">{t.platform.fillToast}</div>}
    </section>
  )
}
