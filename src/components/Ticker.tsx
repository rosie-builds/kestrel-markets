import { ASSETS, fmtPct, fmtPrice } from '../data'
import { useI18n } from '../i18n'
import { useLiveQuotes } from '../ui'

export function Ticker() {
  const { t } = useI18n()
  const quotes = useLiveQuotes()
  const items = ASSETS.map((a) => {
    const q = quotes[a.symbol]
    const up = q.change >= 0
    return (
      <span className="tick" key={a.symbol}>
        <span className="tick-sym">{a.symbol}</span>
        <span className={`tick-price ${q.dir === 1 ? 'up' : q.dir === -1 ? 'down' : ''}`}>{fmtPrice(q.price, a.digits)}</span>
        <span className={`tick-chg ${up ? 'pos' : 'neg'}`}>{fmtPct(q.change)}</span>
      </span>
    )
  })

  return (
    <div className="ticker" aria-label={t.strip.simulated}>
      <div className="ticker-label">
        <span className="pulse-dot" aria-hidden="true" />
        {t.strip.simulated}
      </div>
      <div className="ticker-viewport">
        <div className="ticker-track">
          <div className="ticker-group">{items}</div>
          <div className="ticker-group" aria-hidden="true">{items}</div>
        </div>
      </div>
    </div>
  )
}
