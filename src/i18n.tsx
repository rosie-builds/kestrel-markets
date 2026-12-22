import { createContext, useContext, useEffect, useMemo, useState } from 'react'

export type Lang = 'en' | 'ar'

const en = {
  brand: 'Kestrel',
  brandFull: 'Kestrel Global Markets',
  nav: {
    markets: 'Markets',
    platform: 'Platform',
    analytics: 'Analytics',
    security: 'Security',
    pricing: 'Pricing',
    cta: 'Open demo account',
    langLabel: 'Language',
    themeLabel: 'Switch theme',
  },
  strip: {
    simulated: 'Simulated market data',
    simShort: 'Simulated',
    live: 'Live prices',
    liveShort: 'Live',
    source: 'Source',
    updated: 'Updated',
    offline: 'Price feed offline — showing simulated data',
    concept: 'Design concept',
  },
  hero: {
    eyebrow: 'Multi-asset trading infrastructure',
    h1a: 'Trade global markets with',
    h1b: 'institutional-grade execution.',
    sub: 'One desk for equities, FX, commodities, crypto and indices — with the same execution stack behind a first ticket or a millionth. Market prices are live from a public feed, with the source and update time shown next to them. The firm, its desks and every fill on this page are a concept.',
    cta1: 'Open a demo account',
    cta2: 'See the platform',
    note: 'Concept site · no live orders · no accounts created',
    stats: [
      { value: '5', suffix: '', label: 'asset classes on one book' },
      { value: '12,400', suffix: '+', label: 'instruments quoted' },
      { value: '38', suffix: ' ms', label: 'median round trip' },
      { value: '24', suffix: '/6', label: 'desk coverage' },
    ],
    statsNote: 'Illustrative figures for this concept.',
    card: {
      title: 'Terminal',
      sub: 'Live book preview',
      price: 'Price',
      change: '24h',
      spread: 'Spread',
      session: 'Session',
      badge: 'Simulated',
    },
    floatLive: 'Prices: Yahoo Finance',
    floatNote: 'Simulated fills — no venue contacted',
    floatSim: 'Simulated prices',
  },
  assets: {
    eyebrow: 'Markets',
    h2: 'Five asset classes, one margin account.',
    sub: 'Equities, FX, commodities, crypto and indices priced from a single book. Quotes below are live from a public market feed and refresh once a minute.',
    tabs: { equities: 'Equities', fx: 'FX', commodities: 'Commodities', crypto: 'Crypto', indices: 'Indices' },
    colSymbol: 'Instrument',
    colPrice: 'Last',
    colChange: '24h',
    colSpread: 'Spread',
    colTrend: 'Session trend',
    note: 'Simulated quotes — the price feed is unreachable right now. No order can be placed from this page.',
    noteLive: 'Live prices from a public market feed, refreshed once a minute. No order can be placed from this page.',
  },
  platform: {
    eyebrow: 'The platform',
    h2: 'The terminal, as a trader actually sees it.',
    sub: 'Chart, depth, ticket and risk on one screen. This preview is interactive: pressing buy or sell records a simulated fill in the positions panel below and sends nothing anywhere.',
    badge: 'Platform preview',
    watchlist: 'Watchlist',
    chart: 'Chart',
    ticket: 'Order ticket',
    positions: 'Positions',
    orderType: 'Order type',
    market: 'Market',
    limit: 'Limit',
    amount: 'Size',
    estimated: 'Est. fill',
    fee: 'Fee',
    place: 'Place simulated order',
    buy: 'Buy',
    sell: 'Sell',
    fillToast: 'Simulated fill recorded — no order was sent.',
    empty: 'No positions yet. Place a simulated order to see it fill here.',
    cols: { symbol: 'Symbol', side: 'Side', size: 'Size', entry: 'Entry', mark: 'Mark', pnl: 'P&L' },
    clear: 'Clear',
    tf: ['1m', '5m', '15m', '1H', '4H', '1D'],
    chartType: { label: 'Chart type', candles: 'Candles', line: 'Line' },
    note: 'Simulated prices and fills — the live feed is unreachable right now.',
    noteLive: 'Chart prices are live from a public market feed; fills are simulated in the browser.',
    chartSim: 'Chart: simulated fallback',
  },
  desk: {
    eyebrow: 'Global coverage',
    h2: 'Follow the sun, not the clock.',
    sub: 'Books hand over desk to desk: London into New York, New York into Singapore, Singapore back into London. Clients get one counterparty across every session.',
    offices: [
      { city: 'London', zone: 'GMT', hours: '08:00 – 16:30' },
      { city: 'New York', zone: 'ET', hours: '08:00 – 16:00' },
      { city: 'Singapore', zone: 'SGT', hours: '09:00 – 17:00' },
      { city: 'Dubai', zone: 'GST', hours: '10:00 – 18:00' },
    ],
    officeLabel: 'Desk hours (concept)',
    note: 'Office locations and hours are illustrative. Kestrel has no offices; it is a fictional firm.',
  },
  tools: {
    eyebrow: 'Tools & analytics',
    h2: 'The research desk, in your browser.',
    sub: 'Charting, an execution API, portfolio risk and backtesting built on the same data plane that prices the book.',
    cards: [
      { title: 'Advanced charting', body: 'Multi-timeframe candles, depth, VWAP and 120 studies on a canvas that keeps up with a moving book.' },
      { title: 'Execution API', body: 'REST for orders and balances, streaming sockets for quotes. One key for paper and production environments.' },
      { title: 'Risk engine', body: 'Pre-trade margin, exposure by sector and currency, stress scenarios on every ticket before it leaves the desk.' },
      { title: 'Market data', body: 'Normalised prints across venues with corporate actions applied, so a backtest sees what the desk saw.' },
      { title: 'Backtesting', body: 'Replay a strategy against years of ticks with realistic fills, borrow costs and financing.' },
      { title: 'Research desk', body: 'Morning notes, positioning data and macro screens written by the people quoting your market.' },
    ],
    codeTitle: 'One call to the desk',
    codeNote: 'Example endpoint for this concept — not a live service.',
    terminalTitle: 'Desk detail',
  },
  security: {
    eyebrow: 'Security & protection',
    h2: 'Built like custody, not like a website.',
    sub: 'The control set a firm at this scale would run: segregated books, hardware keys, cold storage for digital assets and a response team that rehearses. This is a design brief, not a certification.',
    cards: [
      { title: 'Segregated books', body: 'Client balances modelled as separate ledger accounts, reconciled against the omnibus book every hour.' },
      { title: 'Encryption', body: 'TLS 1.3 in transit, AES-256 at rest, keys rotated and held in a managed HSM.' },
      { title: 'Hardware keys', body: 'FIDO2 keys and passkeys for every operator, with step-up approval on withdrawals and key changes.' },
      { title: 'Cold custody', body: 'Digital assets modelled on a 4-of-7 multisig cold scheme; hot wallets capped by policy.' },
      { title: 'Monitoring', body: 'Behavioural anomaly scoring on logins, order flow and withdrawal patterns, reviewed around the clock.' },
      { title: 'Incident response', body: 'Documented runbooks, quarterly game days and a 24-hour breach notification commitment.' },
    ],
    note: 'No licences, audits or certifications are claimed. Kestrel is fictional and processes no money.',
  },
  pricing: {
    eyebrow: 'Pricing',
    h2: 'Commissions that scale with the book, not the brand.',
    sub: 'Three published tiers, no negotiated rebates behind the desk. Rates below are sample figures for this concept.',
    tiers: [
      { name: 'Standard', tagline: 'For a first book', cta: 'Start on Standard' },
      { name: 'Active', tagline: 'For size and flow', cta: 'Trade on Active', featured: 'Most common' },
      { name: 'Institutional', tagline: 'For desks and funds', cta: 'Talk to the desk' },
    ],
    rows: [
      { label: 'Equities, per side', values: ['0.020%', '0.012%', '0.006%'] },
      { label: 'FX spread, EUR/USD', values: ['0.9 pip', '0.4 pip', 'from 0.1 pip'] },
      { label: 'Futures & commodities', values: ['$1.20 / lot', '$0.85 / lot', '$0.55 / lot'] },
      { label: 'Platform fee', values: ['$0 / month', '$25 / month', 'Negotiated'] },
      { label: 'API rate limit', values: ['10 req/s', '60 req/s', 'Dedicated'] },
      { label: 'Minimum balance', values: ['$0', '$25,000', 'By agreement'] },
    ],
    note: 'Sample pricing for this concept site — not an offer, not a quote, and no account can be opened.',
  },
  numbers: {
    eyebrow: 'At a glance',
    items: [
      { value: 12400, suffix: '+', label: 'instruments quoted across venues' },
      { value: 38, suffix: ' ms', label: 'median order round trip' },
      { value: 99.99, suffix: '%', label: 'target availability' },
      { value: 5, suffix: '', label: 'asset classes on one book' },
    ],
    note: 'Illustrative figures for this concept.',
  },
  demo: {
    eyebrow: 'Demo account',
    h2: 'Open a demo account.',
    sub: 'A live build would email credentials and fund the account with paper money. This concept keeps everything in your browser.',
    name: 'Full name',
    namePh: 'Alex Moreau',
    email: 'Work email',
    emailPh: 'alex@firm.com',
    type: 'Account type',
    types: ['Individual', 'Corporate', 'Institution'],
    consent: 'I understand this is a demonstration and no account will be created.',
    submit: 'Request demo account',
    success: 'Demo request saved in your browser. Nothing was sent and no account exists.',
    small: 'Demonstration form — no data leaves this page.',
    required: 'Add your name and email to continue.',
    consentRequired: 'Please confirm you understand this is a demonstration.',
  },
  footer: {
    blurb: 'A concept for a global trading firm: one desk, five asset classes, and execution tooling designed to disappear into the workflow.',
    cols: [
      { title: 'Markets', items: ['Equities', 'FX', 'Commodities', 'Crypto', 'Indices'] },
      { title: 'Platform', items: ['Terminal', 'Execution API', 'Risk engine', 'Market data', 'Pricing'] },
      { title: 'Firm', items: ['About', 'Desk locations', 'Careers', 'Press', 'Contact'] },
      { title: 'Legal', items: ['Terms (sample)', 'Privacy (sample)', 'Risk disclosure', 'Cookies (sample)'] },
    ],
    riskTitle: 'Risk warning',
    risk: 'Trading leveraged products carries a high level of risk and can result in losses that exceed your deposit. The figures on this site are simulated examples. Nothing here is investment advice or a solicitation.',
    fiction: 'Kestrel Global Markets is a fictional company built as a design concept. Prices, offices, staff, licences, awards and policies shown anywhere on this site are examples, not real facts. No accounts, payments or orders exist.',
    rights: 'Kestrel Global Markets (concept) — live prices via Yahoo Finance, everything else fictional.',
    backTop: 'Back to top',
    demoTag: 'demo',
  },
}

const ar: typeof en = {
  brand: 'كيستريل',
  brandFull: 'كيستريل للأسواق العالمية',
  nav: {
    markets: 'الأسواق',
    platform: 'المنصة',
    analytics: 'التحليلات',
    security: 'الأمان',
    pricing: 'العمولات',
    cta: 'افتح حساب تجريبي',
    langLabel: 'اللغة',
    themeLabel: 'تغيير المظهر',
  },
  strip: {
    simulated: 'بيانات أسعار محاكاة',
    simShort: 'محاكاة',
    live: 'أسعار حقيقية',
    liveShort: 'حقيقي',
    source: 'المصدر',
    updated: 'آخر تحديث',
    offline: 'مصدر الأسعار متوقف — بنعرض بيانات محاكاة',
    concept: 'نموذج تصميم',
  },
  hero: {
    eyebrow: 'بنية تداول متعددة الأصول',
    h1a: 'تداول الأسواق العالمية',
    h1b: 'بتنفيذ بمستوى المؤسسات',
    sub: 'مكتب واحد للأسهم والفوركس والسلع والكريبتو والمؤشرات، بنفس محرك التنفيذ لأول أمر أو للمليون. أسعار السوق حقيقية من مصدر عام، والمصدر ووقت آخر تحديث ظاهرين جانب الأسعار. لكن الشركة ومكاتبها وكل تنفيذ في الصفحة نموذج توضيحي.',
    cta1: 'افتح حساب تجريبي',
    cta2: 'شوف المنصة',
    note: 'موقع نموذجي · مفيش أوامر حقيقية · مفيش حسابات بتتفتح',
    stats: [
      { value: '5', suffix: '', label: 'فئات أصول على دفتر واحد' },
      { value: '12,400', suffix: '+', label: 'أداة مالية متسعّرة' },
      { value: '38', suffix: ' مللي', label: 'متوسط زمن دورة الأمر' },
      { value: '24', suffix: '/6', label: 'تغطية مكتب التداول' },
    ],
    statsNote: 'أرقام توضيحية لهذا النموذج.',
    card: {
      title: 'الترمينال',
      sub: 'معاينة حيّة للدفتر',
      price: 'السعر',
      change: '٢٤ ساعة',
      spread: 'الفرق',
      session: 'الجلسة',
      badge: 'محاكاة',
    },
    floatLive: 'أسعار من Yahoo Finance',
    floatNote: 'التنفيذ محاكاة — مفيش أوامر حقيقية',
    floatSim: 'أسعار محاكاة',
  },
  assets: {
    eyebrow: 'الأسواق',
    h2: 'خمس فئات أصول، حساب هامش واحد.',
    sub: 'أسهم وفوركس وسلع وكريبتو ومؤشرات من دفتر واحد. الأسعار تحت حقيقية من مصدر عام للسوق وبتتحدّث كل دقيقة.',
    tabs: { equities: 'الأسهم', fx: 'الفوركس', commodities: 'السلع', crypto: 'الكريبتو', indices: 'المؤشرات' },
    colSymbol: 'الأداة',
    colPrice: 'آخر سعر',
    colChange: '٢٤ ساعة',
    colSpread: 'الفرق',
    colTrend: 'حركة الجلسة',
    note: 'أسعار محاكاة — مصدر الأسعار مش متاح دلوقتي. مفيش أوامر ممكن تتنفذ من الصفحة دي.',
    noteLive: 'أسعار حقيقية من مصدر عام للسوق بتتحدّث كل دقيقة. مفيش أوامر ممكن تتنفذ من الصفحة دي.',
  },
  platform: {
    eyebrow: 'المنصة',
    h2: 'الترمينال زي ما المتداول بيشوفه فعلًا.',
    sub: 'شارت وعمق سوق وتذكرة أمر وإدارة مخاطر في شاشة واحدة. المعاينة دي تفاعلية: لما تدوس شراء أو بيع بيتسجل تنفيذ محاكاة في جدول المراكز تحت ومفيش أي حاجة بتتبعت.',
    badge: 'معاينة المنصة',
    watchlist: 'قائمة المتابعة',
    chart: 'الشارت',
    ticket: 'تذكرة الأمر',
    positions: 'المراكز',
    orderType: 'نوع الأمر',
    market: 'سوق',
    limit: 'محدد',
    amount: 'الحجم',
    estimated: 'التنفيذ التقديري',
    fee: 'العمولة',
    place: 'نفّذ أمر محاكاة',
    buy: 'شراء',
    sell: 'بيع',
    fillToast: 'تم تسجيل تنفيذ محاكاة — مفيش أمر اتبعت.',
    empty: 'مفيش مراكز لسه. نفّذ أمر محاكاة عشان يظهر هنا.',
    cols: { symbol: 'الأداة', side: 'الاتجاه', size: 'الحجم', entry: 'الدخول', mark: 'السعر الحالي', pnl: 'الربح والخسارة' },
    clear: 'مسح',
    tf: ['١د', '٥د', '١٥د', 'س', '٤س', 'يوم'],
    chartType: { label: 'نوع الشارت', candles: 'شموع', line: 'خط' },
    note: 'الأسعار والتنفيذ محاكاة — مصدر الأسعار مش متاح دلوقتي.',
    noteLive: 'أسعار الشارت حقيقية من مصدر عام للسوق، والتنفيذ محاكاة في المتصفح.',
    chartSim: 'الشارت: محاكاة (المصدر مش متاح)',
  },
  desk: {
    eyebrow: 'تغطية عالمية',
    h2: 'امشي ورا الشمس، مش ورا الساعة.',
    sub: 'الدفاتر بتتسلّم من مكتب لمكتب: لندن لنيويورك، نيويورك لسنغافورة، وسنغافورة ترجع للندن. العميل بيبقى مع طرف واحد في كل الجلسات.',
    offices: [
      { city: 'لندن', zone: 'GMT', hours: '08:00 – 16:30' },
      { city: 'نيويورك', zone: 'ET', hours: '08:00 – 16:00' },
      { city: 'سنغافورة', zone: 'SGT', hours: '09:00 – 17:00' },
      { city: 'دبي', zone: 'GST', hours: '10:00 – 18:00' },
    ],
    officeLabel: 'ساعات المكتب (نموذج)',
    note: 'المكاتب والمواعيد للتوضيح. كيستريل شركة خيالية وملهاش مكاتب حقيقية.',
  },
  tools: {
    eyebrow: 'الأدوات والتحليلات',
    h2: 'مكتب الأبحاث، جوه المتصفح.',
    sub: 'شارتات وواجهة تنفيذ ومخاطر محفظة واختبار استراتيجيات، كلها على نفس مصدر البيانات اللي بيسعّر الدفتر.',
    cards: [
      { title: 'شارتات متقدمة', body: 'شموع على فترات متعددة، عمق سوق، VWAP وأكثر من 120 مؤشر على كانفس بيمشي مع السوق.' },
      { title: 'واجهة تنفيذ API', body: 'REST للأوامر والأرصدة، وسوكيتس لبث الأسعار. مفتاح واحد لبيئة التجربة وبيئة الإنتاج.' },
      { title: 'محرك المخاطر', body: 'هامش قبل التنفيذ، وتعرض حسب القطاع والعملة، وسيناريوهات ضغط على كل تذكرة قبل ما تخرج.' },
      { title: 'بيانات السوق', body: 'أسعار موحّدة من كل المنصات مع تعديلات الشركات، عشان الاختبار يشوف نفس اللي المكتب شافه.' },
      { title: 'اختبار الاستراتيجيات', body: 'شغّل استراتيجية على سنين من التِكّات بتنفيذ واقعي وتكاليف اقتراض وتمويل.' },
      { title: 'مكتب الأبحاث', body: 'ملاحظات صباحية وبيانات مراكز وشاشات ماكرو، مكتوبة من نفس الناس اللي بتسعّر سوقك.' },
    ],
    codeTitle: 'نداء واحد للمكتب',
    codeNote: 'عنوان تجريبي للنموذج ده — مش خدمة شغالة.',
    terminalTitle: 'تفاصيل المكتب',
  },
  security: {
    eyebrow: 'الأمان والحماية',
    h2: 'مبني زي شركة حفظ أصول، مش زي موقع.',
    sub: 'مجموعة الضوابط اللي شركة بالحجم ده بتشغّلها: دفاتر منفصلة، مفاتيح هاردوير، تخزين بارد للأصول الرقمية، وفريق استجابة بيتدرب. ده تصميم مقترح، مش شهادة.',
    cards: [
      { title: 'دفاتر منفصلة', body: 'أرصدة العملاء كنموذج دفاتر منفصلة، بتتطابق مع الدفتر المجمّع كل ساعة.' },
      { title: 'تشفير', body: 'TLS 1.3 أثناء النقل، AES-256 للتخزين، ومفاتيح بتتغيّر ومحفوظة في HSM مُدار.' },
      { title: 'مفاتيح هاردوير', body: 'مفاتيح FIDO2 وpasskeys لكل مشغّل، مع موافقة إضافية على السحب وتغيير المفاتيح.' },
      { title: 'حفظ بارد', body: 'الأصول الرقمية على نموذج محفظة باردة 4 من 7، والمحافظ الساخنة محدودة بسياسة.' },
      { title: 'مراقبة', body: 'تقييم سلوكي للدخول وتدفق الأوامر وأنماط السحب، ومراجعة على مدار الساعة.' },
      { title: 'استجابة للحوادث', body: 'خطط موثّقة وتجارب ربع سنوية والتزام بإخطار خلال 24 ساعة.' },
    ],
    note: 'مفيش تراخيص أو تدقيق أو شهادات معلنة. كيستريل شركة خيالية ومش بتستقبل أموال.',
  },
  pricing: {
    eyebrow: 'العمولات',
    h2: 'عمولات بتكبر مع الدفتر، مش مع الاسم.',
    sub: 'ثلاث فئات معلنة، بدون خصومات مستترة. الأرقام تحت نماذج توضيحية للنموذج ده.',
    tiers: [
      { name: 'أساسي', tagline: 'لأول دفتر', cta: 'ابدأ بالأساسي' },
      { name: 'نشِط', tagline: 'للحجم والتدفق', cta: 'تداول على النشِط', featured: 'الأكثر استخدامًا' },
      { name: 'مؤسسي', tagline: 'للمكاتب والصناديق', cta: 'كلّم المكتب' },
    ],
    rows: [
      { label: 'الأسهم، لكل جهة', values: ['0.020%', '0.012%', '0.006%'] },
      { label: 'فرق الفوركس، EUR/USD', values: ['0.9 نقطة', '0.4 نقطة', 'من 0.1 نقطة'] },
      { label: 'العقود والسلع', values: ['1.20$ / لوت', '0.85$ / لوت', '0.55$ / لوت'] },
      { label: 'رسوم المنصة', values: ['0$ / شهر', '25$ / شهر', 'بالاتفاق'] },
      { label: 'حد واجهة الـAPI', values: ['10 طلب/ث', '60 طلب/ث', 'مخصص'] },
      { label: 'أقل رصيد', values: ['0$', '25,000$', 'بالاتفاق'] },
    ],
    note: 'أسعار نموذجية للموقع ده — مش عرض ومش تسعير، ومفيش حساب ممكن يتفتح.',
  },
  numbers: {
    eyebrow: 'نظرة سريعة',
    items: [
      { value: 12400, suffix: '+', label: 'أداة مالية متسعّرة عبر المنصات' },
      { value: 38, suffix: ' مللي', label: 'متوسط زمن دورة الأمر' },
      { value: 99.99, suffix: '%', label: 'توافر مستهدف' },
      { value: 5, suffix: '', label: 'فئات أصول على دفتر واحد' },
    ],
    note: 'أرقام توضيحية لهذا النموذج.',
  },
  demo: {
    eyebrow: 'حساب تجريبي',
    h2: 'افتح حساب تجريبي.',
    sub: 'النسخة الحقيقية كانت هتبعت بيانات دخول وتفلّس الحساب بفلوس ورقية. النموذج ده بيخلي كل حاجة في المتصفح.',
    name: 'الاسم بالكامل',
    namePh: 'أحمد سامي',
    email: 'إيميل العمل',
    emailPh: 'ahmed@firm.com',
    type: 'نوع الحساب',
    types: ['فردي', 'شركة', 'مؤسسة'],
    consent: 'أفهم إن ده نموذج توضيحي ومفيش حساب هيتفتح.',
    submit: 'اطلب حساب تجريبي',
    success: 'تم حفظ الطلب في متصفحك. مفيش حاجة اتبعتت ومفيش حساب موجود.',
    small: 'فورم توضيحي — مفيش بيانات بتخرج من الصفحة.',
    required: 'اكتب اسمك وإيميلك عشان تكمّل.',
    consentRequired: 'أكد إنك فاهم إن ده نموذج توضيحي.',
  },
  footer: {
    blurb: 'نموذج لشركة تداول عالمية: مكتب واحد، خمس فئات أصول، وأدوات تنفيذ معمولة تختفي جوه الشغل.',
    cols: [
      { title: 'الأسواق', items: ['الأسهم', 'الفوركس', 'السلع', 'الكريبتو', 'المؤشرات'] },
      { title: 'المنصة', items: ['الترمينال', 'واجهة التنفيذ', 'محرك المخاطر', 'بيانات السوق', 'العمولات'] },
      { title: 'الشركة', items: ['من نحن', 'مواقع المكاتب', 'الوظائف', 'الصحافة', 'تواصل'] },
      { title: 'قانوني', items: ['الشروط (نموذج)', 'الخصوصية (نموذج)', 'إفصاح المخاطر', 'الكوكيز (نموذج)'] },
    ],
    riskTitle: 'تحذير المخاطر',
    risk: 'تداول المنتجات ذات الرفع المالي عالي المخاطر وممكن يخسّرك أكتر من إيداعك. الأرقام في الموقع ده أمثلة محاكاة، ومفيش هنا نصيحة استثمارية أو دعوة للتعاقد.',
    fiction: 'كيستريل للأسواق العالمية شركة خيالية اتعملت كنموذج تصميم. الأسعار والمكاتب والفريق والتراخيص والجوائز والسياسات المعروضة أمثلة، مش حقائق. مفيش حسابات أو مدفوعات أو أوامر حقيقية.',
    rights: 'كيستريل للأسواق العالمية (نموذج) — الأسعار الحية عبر Yahoo Finance، والباقي خيالي.',
    backTop: 'لأعلى',
    demoTag: 'نموذج',
  },
}

export const dict: Record<Lang, typeof en> = { en, ar }

type Ctx = { lang: Lang; t: typeof en; setLang: (l: Lang) => void; dir: 'ltr' | 'rtl' }
const LangContext = createContext<Ctx>({ lang: 'en', t: en, setLang: () => {}, dir: 'ltr' })

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    if (typeof window !== 'undefined') {
      const q = new URLSearchParams(window.location.search).get('lang')
      if (q === 'ar' || q === 'en') return q
    }
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('kestrel-lang') : null
    return saved === 'ar' ? 'ar' : 'en'
  })
  useEffect(() => {
    const root = document.documentElement
    root.lang = lang
    root.dir = lang === 'ar' ? 'rtl' : 'ltr'
    root.dataset.lang = lang
    localStorage.setItem('kestrel-lang', lang)
  }, [lang])
  const value = useMemo<Ctx>(
    () => ({ lang, t: dict[lang], setLang, dir: lang === 'ar' ? 'rtl' : 'ltr' }),
    [lang]
  )
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useI18n() {
  return useContext(LangContext)
}

export function useTheme() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      const q = new URLSearchParams(window.location.search).get('theme')
      if (q === 'dark' || q === 'light') return q
    }
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('kestrel-theme') : null
    return saved === 'dark' ? 'dark' : 'light'
  })
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('kestrel-theme', theme)
  }, [theme])
  return { theme, toggle: () => setTheme((v) => (v === 'dark' ? 'light' : 'dark')) }
}
