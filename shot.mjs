import puppeteer from 'puppeteer-core'
import fs from 'node:fs'

const base = process.env.BASE || 'http://127.0.0.1:4173/'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', '--force-color-profile=srgb'],
})

async function shot(page, name, selector, offset = 0) {
  if (selector) {
    await page.evaluate((sel, off) => {
      const el = document.querySelector(sel)
      if (!el) return
      const y = el.getBoundingClientRect().top + window.scrollY - off
      window.scrollTo({ top: y, behavior: 'instant' })
    }, selector, offset)
  }
  await sleep(1400)
  await page.screenshot({ path: `shots/${name}.png` })
  console.log('shot', name)
}

const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })
await page.goto(base, { waitUntil: 'networkidle0', timeout: 60000 })
await page.evaluate(() => document.fonts.ready)
await sleep(2200)
await shot(page, '01-hero')
await shot(page, '02-markets', '#markets', 0)
await shot(page, '03-platform', '#platform', 0)
await shot(page, '04-desk', '.desk-section', 0)
await shot(page, '05-analytics', '#analytics', 0)
await shot(page, '06-security', '#security', 0)
await shot(page, '07-pricing', '#pricing', 0)
await shot(page, '08-numbers', '.numbers-band', 120)
await shot(page, '09-demo', '#demo', 0)
await shot(page, '10-footer', '.site-footer', 0)
await shot(page, '11-ar-hero', null, 0)

// arabic
await page.evaluate(() => {
  localStorage.setItem('kestrel-lang', 'ar')
})
await page.reload({ waitUntil: 'networkidle0' })
await page.evaluate(() => document.fonts.ready)
await sleep(2000)
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
await sleep(800)
await page.screenshot({ path: 'shots/11-ar-hero.png' })
await shot(page, '12-ar-platform', '#platform', 0)
await page.evaluate(() => localStorage.setItem('kestrel-lang', 'en'))

// mobile
const m = await browser.newPage()
await m.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await m.goto(base, { waitUntil: 'networkidle0', timeout: 60000 })
await m.evaluate(() => document.fonts.ready)
await sleep(2000)
await m.screenshot({ path: 'shots/13-m-hero.png' })
await shot(m, '14-m-markets', '#markets', 0)
await shot(m, '15-m-platform', '#platform', 0)
await shot(m, '16-m-demo', '#demo', 0)

await browser.close()
console.log('done')
