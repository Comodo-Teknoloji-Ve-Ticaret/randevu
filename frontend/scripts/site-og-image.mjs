// Tanıtım sitesinin paylaşım görseli (og:image, 1200×630): WhatsApp/Instagram/Google'da bağlantı önizlemesi.
// Kullanım: node scripts/site-og-image.mjs  →  ../site/assets/og.png
import puppeteer from 'puppeteer-core'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const site = fileURLToPath(new URL('../../site/', import.meta.url))
const cfg = JSON.parse(readFileSync(site + 'site.config.json', 'utf8'))
const b64 = (f) => readFileSync(site + f).toString('base64')
const html = `<html><head><style>
@font-face { font-family: J; font-weight: 400 800; src: url(data:font/woff2;base64,${b64('assets/fonts/jakarta-latin.woff2')}) format('woff2'); }
@font-face { font-family: J; font-weight: 400 800; src: url(data:font/woff2;base64,${b64('assets/fonts/jakarta-latin-ext.woff2')}) format('woff2'); unicode-range: U+0100-02BA; }
* { box-sizing: border-box; margin: 0; } body { width: 1200px; height: 630px; font-family: J, sans-serif; background: #f6f5f1; color: #14222b; display: flex; }
.l { flex: 1; padding: 64px 0 56px 72px; display: flex; flex-direction: column; }
.l img { height: 64px; width: auto; align-self: flex-start; }
h1 { font-size: 64px; font-weight: 800; letter-spacing: -0.04em; line-height: 1.05; margin-top: 54px; }
h1 span { color: #0f6b5c; }
p { font-size: 25px; color: #5a6670; margin-top: 22px; line-height: 1.4; }
.chips { margin-top: auto; display: flex; gap: 10px; flex-wrap: wrap; }
.chips span { background: #e3f1ec; color: #134a41; font-weight: 700; font-size: 20px; padding: 10px 16px; border-radius: 12px; }
.r { width: 360px; background: #0d2f2b; color: #fff; display: flex; flex-direction: column; justify-content: center; padding: 48px 40px; gap: 26px; }
.r small { display: block; color: #a8c9bf; font-size: 19px; font-weight: 600; }
.r b { font-size: 46px; font-weight: 800; letter-spacing: -0.02em; }
.r b i { font-style: normal; font-size: 22px; color: #a8c9bf; font-weight: 600; margin-left: 4px; }
.r .tel { border-top: 1px solid rgba(255,255,255,.18); padding-top: 24px; font-size: 26px; font-weight: 800; }
</style></head><body>
<div class="l"><img src="data:image/png;base64,${b64('assets/brand/logo.png')}"><h1>Salonunuzu <span>tek panelden</span> yönetin.</h1>
<p>Online randevu, WhatsApp hatırlatma, kasa, prim ve stok — kuaför, berber ve güzellik salonları için.</p>
<div class="chips"><span>7/24 online randevu</span><span>Kurulum yok</span><span>Tüm özellikler dahil</span></div></div>
<div class="r"><div><small>Aylık</small><b>₺${cfg.priceMonthly}<i>/ay</i></b></div><div><small>Yıllık (365 gün)</small><b>₺${cfg.priceYearly}<i>/yıl</i></b></div><div class="tel"><small>Bilgi ve demo</small>${cfg.phone}</div></div>
</body></html>`
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' })
const p = await b.newPage()
await p.setViewport({ width: 1200, height: 630 })
await p.setContent(html, { waitUntil: 'load' })
await p.evaluate(() => document.fonts.ready)
await p.screenshot({ path: site + 'assets/og.png' })
await b.close()
console.log('✓ site/assets/og.png')
