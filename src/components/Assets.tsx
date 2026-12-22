import { useState } from 'react'
import { ASSETS, CLASS_ORDER, AssetClass, fmtPct, fmtPrice } from '../data'
import { useI18n } from '../i18n'
import { useMarket } from '../market'
import { DataBadge, DayRange, SectionHead, Sparkline } from '../ui'

export function Assets() {
  const { t, lang } = useI18n()
  const [active, setActive] = useState<AssetClass>('equities')
  const { quotes, status } = useMarket()
  const list = ASSETS.filter((a) => a.cls === active)
  const live = status === 'live'

  return (
    <section className="section" id="markets">
      <div className="container">
        <SectionHead eyebrow={t.assets.eyebrow} title={t.assets.h2} sub={t.assets.sub} />

        <div className="markets-toolbar">
          <div className="tabs" role="tablist" aria-label={t.assets.eyebrow}>
            {CLASS_ORDER.map((cls) => (
              <button
                key={cls}
                role="tab"
                aria-selected={active === cls}
                className={`tab ${active === cls ? 'on' : ''}`}
                onClick={() => setActive(cls)}
              >
                {t.assets.tabs[cls]}
                <span className="tab-count">{ASSETS.filter((a) => a.cls === cls).length}</span>
              </button>
            ))}
          </div>
          <DataBadge />
        </div>

        <div className="asset-grid">
          {list.map((a, i) => {
            const q = quotes[a.symbol]
            const pos = q.change >= 0
            return (
              <article
                className={`asset-card ${q.dir === 1 ? 'flash-up' : q.dir === -1 ? 'flash-down' : ''}`}
                key={a.symbol}
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <header className="ac-head">
                  <div className="ac-id">
                    <span className="ac-sym">{a.symbol}</span>
                    <span className="ac-name">{lang === 'ar' ? a.nameAr : a.name}</span>
                  </div>
                  <span className={`chg ${pos ? 'pos' : 'neg'}`}>{fmtPct(q.change)}</span>
                </header>
                <div className="ac-price">{fmtPrice(q.price, a.digits)}</div>
                <div className="ac-spark">
                  {q.series.length >= 6 ? (
                    <Sparkline values={q.series} positive={pos} id={`a-${a.seed}`} width={230} height={48} />
                  ) : typeof q.low === 'number' && typeof q.high === 'number' && q.high > q.low ? (
                    <DayRange low={q.low} high={q.high} price={q.price} positive={pos} width={230} height={48} />
                  ) : (
                    <Sparkline values={q.series} positive={pos} id={`a-${a.seed}`} width={230} height={48} animate={false} />
                  )}
                </div>
                <footer className="ac-foot">
                  <span>
                    {t.assets.colSpread} <strong>{a.spread}</strong>
                  </span>
                  <span className={live ? 'foot-live' : 'muted'}>{live ? t.strip.liveShort : t.strip.simShort}</span>
                </footer>
              </article>
            )
          })}
        </div>
        <p className="foot-note">{live ? t.assets.noteLive : t.assets.note}</p>
      </div>
    </section>
  )
}
