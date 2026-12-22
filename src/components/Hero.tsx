import { ASSETS, fmtPct, fmtPrice } from '../data'
import { useI18n } from '../i18n'
import { useMarket } from '../market'
import { AreaChart, DayRange, Icon, Reveal, Sparkline } from '../ui'

const btc = ASSETS.find((a) => a.symbol === 'BTC/USD')!
const strip = [ASSETS[0], ASSETS[6], ASSETS[11], ASSETS[16]]

export function Hero() {
  const { t } = useI18n()
  const { quotes, status, source } = useMarket()
  const q = quotes['BTC/USD']
  const up = q.change >= 0
  const live = status === 'live'
  const heroSeries = q.series.length > 44 ? q.series.filter((_, i) => i % Math.ceil(q.series.length / 40) === 0) : q.series

  return (
    <section className="hero" id="top">
      <div className="hero-glow" aria-hidden="true" />
      <div className="hero-grid-lines" aria-hidden="true" />
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="dot" aria-hidden="true" />
            {t.hero.eyebrow}
          </p>
          <h1>
            {t.hero.h1a} <span className="accent">{t.hero.h1b}</span>
          </h1>
          <p className="lede">{t.hero.sub}</p>
          <div className="hero-cta">
            <a className="btn btn-primary" href="#demo">
              {t.hero.cta1}
              <Icon name="arrow" size={16} />
            </a>
            <a className="btn btn-ghost" href="#platform">
              {t.hero.cta2}
            </a>
          </div>
          <p className="micro">{t.hero.note}</p>

          <dl className="hero-stats">
            {t.hero.stats.map((s, i) => (
              <div key={i} className="hero-stat">
                <dt>
                  <span className="stat-value">{s.value}</span>
                  <span className="stat-suffix">{s.suffix}</span>
                </dt>
                <dd>{s.label}</dd>
              </div>
            ))}
          </dl>
          <p className="foot-note">{t.hero.statsNote}</p>
        </div>

        <Reveal className="hero-visual" delay={120}>
          <div className="terminal-card">
            <div className="term-head">
              <span className="term-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="term-title">
                {t.hero.card.title} <span className="muted">/ {btc.symbol}</span>
              </span>
              <span className={`chip ${live ? 'chip-live' : 'chip-quiet'}`}>
                {live ? t.strip.liveShort : t.hero.card.badge}
              </span>
            </div>
            <div className="term-price">
              <div>
                <span className="term-big">${fmtPrice(q.price, 0)}</span>
                <span className={`term-chg ${up ? 'pos' : 'neg'}`}>{fmtPct(q.change)}</span>
              </div>
              <span className="term-sub">{t.hero.card.sub}</span>
            </div>
            <div className="term-chart">
              <AreaChart values={heroSeries} width={560} height={210} positive={up} id="hero" />
            </div>
            <div className="term-list">
              {strip.map((a) => {
                const qq = quotes[a.symbol]
                const pos = qq.change >= 0
                return (
                  <div className="term-row" key={a.symbol}>
                    <span className="term-sym">{a.symbol}</span>
                    {qq.series.length >= 6 ? (
                      <Sparkline values={qq.series.slice(-28)} positive={pos} id={`h-${a.seed}`} width={78} height={26} />
                    ) : typeof qq.low === 'number' && typeof qq.high === 'number' && qq.high > qq.low ? (
                      <DayRange low={qq.low} high={qq.high} price={qq.price} positive={pos} width={78} height={26} />
                    ) : (
                      <span />
                    )}
                    <span className="term-price-sm">{fmtPrice(qq.price, a.digits)}</span>
                    <span className={`term-pct ${pos ? 'pos' : 'neg'}`}>{fmtPct(qq.change)}</span>
                  </div>
                )
              })}
            </div>
            <div className="term-foot">
              <span>
                {t.hero.card.spread} <strong>$4.20</strong>
              </span>
              <span>
                {t.hero.card.session} <strong>24/7</strong>
              </span>
              <span className={live ? 'live-dot' : 'sim-dot'} aria-hidden="true" />
            </div>
          </div>

          <div className="float-card">
            <div className="float-icon">
              <Icon name="bolt" size={16} />
            </div>
            <div>
              <strong>{live ? `${t.strip.liveShort} · ${source}` : t.hero.floatSim}</strong>
              <span>{t.hero.floatNote}</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
