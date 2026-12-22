import { LanguageProvider } from './i18n'
import { MarketProvider } from './market'
import { Nav } from './components/Nav'
import { Ticker } from './components/Ticker'
import { Hero } from './components/Hero'
import { Assets } from './components/Assets'
import { Platform } from './components/Platform'
import { GlobalDesk, Tools, Security, Pricing, Numbers, Demo, Footer } from './components/Sections'

export default function App() {
  return (
    <LanguageProvider>
      <MarketProvider>
        <div className="site-head">
          <Nav />
          <Ticker />
        </div>
        <main>
          <Hero />
          <Assets />
          <Platform />
          <GlobalDesk />
          <Tools />
          <Security />
          <Pricing />
          <Numbers />
          <Demo />
        </main>
        <Footer />
      </MarketProvider>
    </LanguageProvider>
  )
}
