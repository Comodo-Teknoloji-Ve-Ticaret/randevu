// Tanıtım sitesindeki telefon görselleri: panelin telefondaki gerçek ekranları (demo salon "Studio Lara").
// Kullanım: geliştirme sunucusu açıkken (npx vite --port 5317)  →  node scripts/site-phone-shots.mjs
// Çıktı: ../site/assets/shots/tel-*.webp (780×1688, iPhone boyutu 390×844 @2x)
import puppeteer from 'puppeteer-core'
import { fileURLToPath } from 'node:url'

const BASE = process.env.BASE ?? 'http://127.0.0.1:5317/'
const OUT = fileURLToPath(new URL('../../site/assets/shots/', import.meta.url))
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new' })
try {
  const p = await b.newPage()
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  const go = async (route) => { await p.goto('about:blank'); await p.goto(BASE + '#' + route, { waitUntil: 'networkidle0' }); await sleep(700) }
  const shot = async (name) => { await sleep(500); await p.screenshot({ path: `${OUT}tel-${name}.webp`, type: 'webp', quality: 82 }); console.log('✓ tel-' + name + '.webp') }

  // Temiz demo verisi, salon sahibi oturumu, tanıtım turu kapalı
  await p.goto(BASE + '#/giris', { waitUntil: 'networkidle0' })
  await p.evaluate(() => {
    localStorage.removeItem('makas:v1')
    localStorage.setItem('makas:session', JSON.stringify({ userId: 'u_t_lara_owner', branchId: null, theme: 'light' }))
    localStorage.setItem('rh:tour-off', '1')
    localStorage.removeItem('rh:sidebar-mini')
  })
  await go('/takvim')
  // Görselde lisans uyarı bandı çıkmasın: yalnız bu tarayıcıdaki demo verisinde lisans 1 yıl
  await p.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('makas:v1'))
    const t = d.tenants.find((x) => x.id === 't_lara')
    t.license = { start: new Date().toISOString().slice(0, 10), days: 365 }
    localStorage.setItem('makas:v1', JSON.stringify(d))
  })

  // 1) Takvim: randevulu ilk gün (bugün pazar olabilir)
  await go('/takvim')
  for (let i = 0; i < 7 && !(await p.$('.tg-col .ap')); i++) { await p.click('[aria-label="Sonraki"]'); await sleep(400) }
  await p.evaluate(() => {
    const first = [...document.querySelectorAll('.tg-col .ap')].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0]
    window.scrollTo(0, window.scrollY + first.getBoundingClientRect().top - 190)
  })
  await shot('takvim')

  // 2) Randevu detayı (dokununca alttan açılan pencere)
  const ap = await p.evaluate(() => { const a = [...document.querySelectorAll('.tg-col .ap')].find((x) => { const r = x.getBoundingClientRect(); return r.top > 200 && r.bottom < innerHeight - 90 && r.height > 50 }); const r = a.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 20 } })
  await p.touchscreen.tap(ap.x, ap.y)
  await shot('randevu')

  // 3) Müşteri kartı → boya kartı: en çok boya kaydı olan müşteri
  await go('/musteriler')
  const name = await p.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('makas:v1'))
    const count = {}
    for (const c of d.colorCards.filter((x) => x.tenantId === 't_lara')) count[c.customerId] = (count[c.customerId] ?? 0) + 1
    const id = Object.entries(count).sort((a, b) => b[1] - a[1])[0][0]
    return d.customers.find((c) => c.id === id).name
  })
  await p.type('input[placeholder*="Ad veya telefon"]', name); await sleep(500)
  await p.evaluate((n) => [...document.querySelectorAll('tbody tr, .list-item')].find((r) => r.textContent.includes(n))?.click(), name); await sleep(500)
  await p.evaluate(() => [...document.querySelectorAll('.drawer .tabs button')].find((b) => b.textContent.includes('Boya kartı'))?.click())
  await shot('musteri')

  // 4) WhatsApp hatırlatmaları
  await go('/mesajlar')
  await shot('mesajlar')

  // 5) Raporlar
  await go('/raporlar')
  await shot('raporlar')
} finally {
  await Promise.race([b.close(), sleep(5000)])
}
process.exit(0)
