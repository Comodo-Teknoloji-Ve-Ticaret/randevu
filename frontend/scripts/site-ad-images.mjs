// Google Ads duyarlı görüntülü reklam görselleri → ../site/assets/reklam/
// Yatay 1200×628 (1.91:1), kare 1200×1200, kare logo 512×512, yatay logo 800×200 (4:1).
// Kullanım: node scripts/site-ad-images.mjs
import puppeteer from 'puppeteer-core'
import { mkdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const site = fileURLToPath(new URL('../../site/', import.meta.url))
const out = site + 'assets/reklam/'
mkdirSync(out, { recursive: true })
const b64 = (f) => readFileSync(site + f).toString('base64')
const font = `@font-face { font-family: J; font-weight: 400 800; src: url(data:font/woff2;base64,${b64('assets/fonts/jakarta-latin.woff2')}) format('woff2'); }
@font-face { font-family: J; font-weight: 400 800; src: url(data:font/woff2;base64,${b64('assets/fonts/jakarta-latin-ext.woff2')}) format('woff2'); unicode-range: U+0100-02BA; }`
const shot = (n) => `data:image/webp;base64,${b64(`assets/shots/${n}.webp`)}`
const logo = `data:image/png;base64,${b64('assets/brand/logo.png')}`
const mark = `data:image/png;base64,${b64('assets/brand/mark.png')}`
const base = `* { box-sizing: border-box; margin: 0; } body { font-family: J, sans-serif; color: #14222b; overflow: hidden; }
.phone { background: #0f1a1f; border-radius: 52px; padding: 12px; box-shadow: 0 40px 80px -30px rgba(0,0,0,.55); }
.phone img { display: block; width: 100%; border-radius: 40px; }`

const pages = {
  // Yatay: solda mesaj, sağda telefonda gerçek takvim ekranı (metin görselin ~%20'sini geçmez)
  'yatay-1200x628': [1200, 628, `<style>${font}${base}
    body { width: 1200px; height: 628px; background: linear-gradient(120deg, #f6f5f1 0%, #f6f5f1 55%, #e3f1ec 100%); display: flex; align-items: center; padding: 0 0 0 72px; }
    .l { flex: 1; } .l img { height: 54px; } h1 { font-size: 58px; font-weight: 800; letter-spacing: -0.035em; line-height: 1.05; margin-top: 38px; } h1 span { color: #0f6b5c; }
    .chips { display: flex; gap: 10px; margin-top: 30px; } .chips span { background: #134a41; color: #fff; font-weight: 700; font-size: 19px; padding: 10px 16px; border-radius: 12px; }
    .r { width: 420px; height: 628px; position: relative; } .r .phone { position: absolute; width: 300px; left: 60px; top: 54px; transform: rotate(-4deg); }
  </style><div class="l"><img src="${logo}"><h1>Salonunuzu<br><span>tek panelden</span><br>yönetin.</h1><div class="chips"><span>7/24 online randevu</span><span>WhatsApp hatırlatma</span></div></div>
  <div class="r"><div class="phone"><img src="${shot('tel-takvim')}"></div></div>`],
  // Kare: üstte mesaj, altta iki telefon
  'kare-1200x1200': [1200, 1200, `<style>${font}${base}
    body { width: 1200px; height: 1200px; background: linear-gradient(170deg, #f6f5f1 0%, #f6f5f1 50%, #e3f1ec 100%); padding: 80px 80px 0; text-align: center; }
    .top img { height: 64px; } h1 { font-size: 76px; font-weight: 800; letter-spacing: -0.035em; line-height: 1.04; margin-top: 40px; } h1 span { color: #0f6b5c; }
    p { font-size: 30px; color: #5a6670; margin-top: 22px; }
    .phones { position: relative; height: 640px; margin-top: 50px; } .phones .phone { position: absolute; width: 330px; }
    .phones .a { left: 170px; top: 40px; transform: rotate(-6deg); } .phones .b { right: 170px; top: 0; transform: rotate(5deg); }
  </style><div class="top"><img src="${logo}"><h1>Kuaför ve güzellik<br>salonları için <span>randevu</span></h1><p>Online randevu · WhatsApp hatırlatma · Kasa ve prim</p></div>
  <div class="phones"><div class="phone a"><img src="${shot('tel-musteri')}"></div><div class="phone b"><img src="${shot('tel-takvim')}"></div></div>`],
  // Logolar kaynak boyutuna yakın üretilir (büyütülünce bulanıklaşır); Google alt sınırı: kare 128×128, yatay 512×128
  'logo-kare-512x512': [512, 512, `<style>${base} body { width: 512px; height: 512px; background: #fff; display: grid; place-items: center; } img { width: 340px; }</style><img src="${mark}">`],
  'logo-yatay-800x200': [800, 200, `<style>${base} body { width: 800px; height: 200px; background: #fff; display: grid; place-items: center; } img { height: 124px; }</style><img src="${logo}">`],
}

const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' })
for (const [name, [w, h, html]] of Object.entries(pages)) {
  const p = await b.newPage()
  await p.setViewport({ width: w, height: h })
  await p.setContent(`<html><head><meta charset="utf-8"></head><body>${html}</body></html>`, { waitUntil: 'load' })
  await p.evaluate(() => document.fonts.ready)
  await p.screenshot({ path: `${out}${name}.png` })
  await p.close()
  console.log(`✓ assets/reklam/${name}.png`)
}
await b.close()
