import { useEffect, useState } from 'react'
import { useI18n } from '../i18n'
import { Counter, Icon, Reveal, SectionHead } from '../ui'

/* ---------------- global coverage ---------------- */
const ZONES = ['Europe/London', 'America/New_York', 'Asia/Singapore', 'Asia/Dubai']

function useClocks() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])
  return ZONES.map((z) =>
    new Intl.DateTimeFormat('en-GB', { timeZone: z, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(now)
  )
}

export function GlobalDesk() {
  const { t } = useI18n()
  const clocks = useClocks()
  return (
    <section className="section desk-section">
      <div className="desk-bg" style={{ backgroundImage: 'url(./img/kestrel-city.jpg)' }} aria-hidden="true" />
      <div className="container desk-grid">
        <div className="desk-copy">
          <SectionHead eyebrow={t.desk.eyebrow} title={t.desk.h2} sub={t.desk.sub} />
          <Reveal delay={80}>
            <div className="desk-tag">
              <Icon name="globe" size={16} />
              {t.desk.officeLabel}
            </div>
          </Reveal>
        </div>
        <div className="office-grid">
          {t.desk.offices.map((o, i) => (
            <Reveal key={o.city} delay={i * 70} className="office-card">
              <div className="office-top">
                <span className="office-city">{o.city}</span>
                <span className="chip chip-quiet">{o.zone}</span>
              </div>
              <div className="office-clock">{clocks[i]}</div>
              <div className="office-hours">{o.hours}</div>
            </Reveal>
          ))}
        </div>
      </div>
      <div className="container">
        <p className="foot-note on-image">{t.desk.note}</p>
      </div>
    </section>
  )
}

/* ---------------- tools ---------------- */
const TOOL_ICONS = ['chart', 'code', 'shield', 'layers', 'pulse', 'globe']

export function Tools() {
  const { t } = useI18n()
  return (
    <section className="section" id="analytics">
      <div className="container">
        <SectionHead eyebrow={t.tools.eyebrow} title={t.tools.h2} sub={t.tools.sub} />
        <div className="tools-grid">
          {t.tools.cards.map((c, i) => (
            <Reveal key={c.title} delay={i * 50} className="tool-card">
              <span className="tool-icon">
                <Icon name={TOOL_ICONS[i]} size={19} />
              </span>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
            </Reveal>
          ))}

          <Reveal className="code-card" delay={60}>
            <div className="code-head">
              <span className="code-title">{t.tools.codeTitle}</span>
              <span className="chip chip-quiet">{t.strip.simulated}</span>
            </div>
            <pre className="code-block" aria-label="Example API request">
              <code>
                <span className="c-method">POST</span> https://api.kestrel.example/v1/orders{'\n'}
                <span className="c-key">Authorization</span>: Bearer &lt;demo-key&gt;{'\n'}
                {'\n'}
                {'{'}
                {'\n  '}
                <span className="c-str">"symbol"</span>: <span className="c-str">"BTC-USD"</span>,{'\n  '}
                <span className="c-str">"side"</span>: <span className="c-str">"buy"</span>,{'\n  '}
                <span className="c-str">"qty"</span>: <span className="c-num">0.5</span>,{'\n  '}
                <span className="c-str">"type"</span>: <span className="c-str">"market"</span>{'\n'}
                {'}'}
                {'\n\n'}
                <span className="c-ok">201</span> {'{'} <span className="c-str">"fill"</span>: <span className="c-num">96428.4</span>, <span className="c-str">"ms"</span>: <span className="c-num">38</span> {'}'}
              </code>
            </pre>
            <p className="code-note">{t.tools.codeNote}</p>
          </Reveal>

          <Reveal className="media-card" delay={110}>
            <div className="media-img" style={{ backgroundImage: 'url(./img/kestrel-desk.jpg)' }} />
            <div className="media-cap">{t.tools.terminalTitle}</div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ---------------- security ---------------- */
const SEC_ICONS = ['lock', 'key', 'shield', 'snow', 'eye', 'pulse']

export function Security() {
  const { t } = useI18n()
  return (
    <section className="section security-section" id="security">
      <div className="container">
        <SectionHead eyebrow={t.security.eyebrow} title={t.security.h2} sub={t.security.sub} />
        <div className="security-grid">
          <Reveal className="sec-media">
            <div className="sec-img" style={{ backgroundImage: 'url(./img/kestrel-screens.jpg)' }} />
            <div className="sec-badges">
              <div>
                <span className="sb-label">Encryption</span>
                <strong>AES-256</strong>
              </div>
              <div>
                <span className="sb-label">Operator keys</span>
                <strong>FIDO2</strong>
              </div>
              <div>
                <span className="sb-label">Cold custody</span>
                <strong>4-of-7</strong>
              </div>
            </div>
          </Reveal>
          <div className="sec-cards">
            {t.security.cards.map((c, i) => (
              <Reveal key={c.title} delay={i * 45} className="sec-card">
                <span className="tool-icon">
                  <Icon name={SEC_ICONS[i]} size={18} />
                </span>
                <h3>{c.title}</h3>
                <p>{c.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
        <p className="foot-note">{t.security.note}</p>
      </div>
    </section>
  )
}

/* ---------------- pricing ---------------- */
export function Pricing() {
  const { t } = useI18n()
  return (
    <section className="section" id="pricing">
      <div className="container">
        <SectionHead eyebrow={t.pricing.eyebrow} title={t.pricing.h2} sub={t.pricing.sub} />
        <Reveal className="price-card">
          <div className="price-scroll">
            <table className="price-table">
              <thead>
                <tr>
                  <th className="price-corner" />
                  {t.pricing.tiers.map((tier: any) => (
                    <th key={tier.name} className={tier.featured ? 'featured' : ''}>
                      {tier.featured && <span className="tier-flag">{tier.featured}</span>}
                      <span className="tier-name">{tier.name}</span>
                      <span className="tier-tag">{tier.tagline}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.pricing.rows.map((row: any) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    {row.values.map((v: string, i: number) => (
                      <td key={i} className={`mono ${t.pricing.tiers[i].featured ? 'featured' : ''}`}>
                        {v}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="price-cta-row">
                  <th scope="row" />
                  {t.pricing.tiers.map((tier: any) => (
                    <td key={tier.name} className={tier.featured ? 'featured' : ''}>
                      <a className={`btn ${tier.featured ? 'btn-primary' : 'btn-ghost'} btn-sm`} href="#demo">
                        {tier.cta}
                      </a>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </Reveal>
        <p className="foot-note">{t.pricing.note}</p>
      </div>
    </section>
  )
}

/* ---------------- numbers ---------------- */
export function Numbers() {
  const { t } = useI18n()
  return (
    <section className="numbers-band">
      <div className="container numbers-inner">
        <p className="eyebrow light">
          <span className="dot" aria-hidden="true" />
          {t.numbers.eyebrow}
        </p>
        <div className="numbers-grid">
          {t.numbers.items.map((n: any, i: number) => (
            <div className="number-cell" key={i}>
              <div className="number-value">
                <Counter value={n.value} decimals={n.value % 1 === 0 ? 0 : 2} suffix={n.suffix} />
              </div>
              <p>{n.label}</p>
            </div>
          ))}
        </div>
        <p className="numbers-note">{t.numbers.note}</p>
      </div>
    </section>
  )
}

/* ---------------- demo ---------------- */
export function Demo() {
  const { t } = useI18n()
  const [form, setForm] = useState({ name: '', email: '', type: t.demo.types[0], consent: false })
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setForm((f) => ({ ...f, type: t.demo.types[0] }))
  }, [t])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim()) {
      setError(t.demo.required)
      return
    }
    if (!form.consent) {
      setError(t.demo.consentRequired)
      return
    }
    setError('')
    setDone(true)
  }

  return (
    <section className="section demo-section" id="demo">
      <div className="demo-bg" style={{ backgroundImage: 'url(./img/kestrel-floor.jpg)' }} aria-hidden="true" />
      <div className="container demo-grid">
        <div className="demo-copy">
          <SectionHead eyebrow={t.demo.eyebrow} title={t.demo.h2} sub={t.demo.sub} />
          <Reveal delay={80}>
            <ul className="demo-points">
              <li>
                <Icon name="check" size={16} />
                {t.hero.note}
              </li>
              <li>
                <Icon name="check" size={16} />
                {t.platform.badge} · {t.strip.simulated}
              </li>
            </ul>
          </Reveal>
        </div>

        <Reveal className="demo-card" delay={60}>
          {done ? (
            <div className="demo-success">
              <span className="success-mark">
                <Icon name="check" size={22} />
              </span>
              <h3>{t.demo.success}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setDone(false)}>
                {t.demo.submit}
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <div className="form-row">
                <label className="field">
                  <span>{t.demo.name}</span>
                  <input
                    type="text"
                    placeholder={t.demo.namePh}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </label>
                <label className="field">
                  <span>{t.demo.email}</span>
                  <input
                    type="email"
                    placeholder={t.demo.emailPh}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </label>
              </div>
              <label className="field">
                <span>{t.demo.type}</span>
                <div className="type-seg" role="group" aria-label={t.demo.type}>
                  {t.demo.types.map((ty: string) => (
                    <button
                      type="button"
                      key={ty}
                      className={form.type === ty ? 'on' : ''}
                      onClick={() => setForm({ ...form, type: ty })}
                    >
                      {ty}
                    </button>
                  ))}
                </div>
              </label>
              <label className="check-row">
                <input
                  type="checkbox"
                  checked={form.consent}
                  onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                />
                <span>{t.demo.consent}</span>
              </label>
              {error && <p className="form-error">{error}</p>}
              <button className="btn btn-primary btn-block" type="submit">
                {t.demo.submit}
                <Icon name="arrow" size={16} />
              </button>
              <p className="form-small">{t.demo.small}</p>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  )
}

/* ---------------- footer ---------------- */
export function Footer() {
  const { t } = useI18n()
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" width="26" height="26">
                <rect width="32" height="32" rx="8" fill="var(--accent)" />
                <path d="M9 24V8h3.4v6.6L20 8h4.6l-7.9 7.6L25 24h-4.6l-5.8-6.9-2.2 2.1V24z" fill="var(--accent-ink)" />
              </svg>
            </span>
            <span className="brand-text">
              <strong>Kestrel</strong>
              <em>Global Markets</em>
            </span>
          </div>
          <p className="footer-blurb">{t.footer.blurb}</p>
          <div className="footer-badges">
            <span className="chip chip-quiet">{t.strip.concept}</span>
            <span className="chip chip-quiet">{t.strip.simulated}</span>
          </div>
        </div>

        {t.footer.cols.map((col: any) => (
          <div className="footer-col" key={col.title}>
            <h4>{col.title}</h4>
            <ul>
              {col.items.map((item: string) => (
                <li key={item}>
                  <span>{item}</span>
                  <em className="demo-tag">{t.footer.demoTag}</em>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="container footer-legal">
        <div className="risk">
          <h5>{t.footer.riskTitle}</h5>
          <p>{t.footer.risk}</p>
        </div>
        <div className="fiction">
          <p>{t.footer.fiction}</p>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© 2026 {t.footer.rights}</span>
        <a href="#top">{t.footer.backTop}</a>
      </div>
    </footer>
  )
}
