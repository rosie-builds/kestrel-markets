import { ASSETS, fmtPct, fmtPrice } from '../data'
import { useI18n } from '../i18n'
import { useMarket } from '../market'

export function Ticker() {
  const { t, lang } = useI18n()
  const { quotes, status, source, updatedAt } = useMarket()
  const time = updatedAt
    ? new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(new Date(updatedAt))
    : ''

  const items = ASSETS.map((a) => {
    const q = quotes[a.symbol]
    const up = q.change >= 0
    return (
      <span className="tick" key={a.symbol}>
        <span className="tick-sym">{a.symbol}</span>
        <span className={`tick-price ${q.dir === 1 ? 'up' : q.dir === -1 ? 'down' : ''}`}>
          {fmtPrice(q.price, a.digits)}
        </span>
        <span className={`tick-chg ${up ? 'pos' : 'neg'}`}>{fmtPct(q.change)}</span>
      </span>
    )
  })

  const live = status === 'live'
  return (
    <div
      className="ticker"
      aria-label={live ? `${t.strip.live} — ${source}` : t.strip.simulated}
      title={live ? `${t.strip.source}: ${source} · ${t.strip.updated} ${time}` : t.strip.offline}
    >
      <div className={`ticker-label ${live ? 'is-live' : 'is-sim'}`}>
        <span className={live ? 'pulse-dot' : 'sim-dot'} aria-hidden="true" />
        <span className="tl-text">{live ? t.strip.live : t.strip.simulated}</span>
        {live && <span className="tl-time">{time}</span>}
      </div>
      <div className="ticker-viewport">
        <div className="ticker-track">
          <div className="ticker-group">{items}</div>
          <div className="ticker-group" aria-hidden="true">
            {items}
          </div>
        </div>
      </div>
    </div>
  )
}
