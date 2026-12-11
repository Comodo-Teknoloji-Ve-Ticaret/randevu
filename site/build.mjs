// Tanıtım sitesini üretir: site.config.json'daki ad, WhatsApp, fiyat… şablona yerleşir → dist/
// Kullanım: node site/build.mjs   (bağımlılık yok)
import { createHash } from 'node:crypto'
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(fileURLToPath(import.meta.url))
const cfg = JSON.parse(readFileSync(join(root, 'site.config.json'), 'utf8'))
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

const digits = String(cfg.whatsapp).replace(/\D/g, '')
if (!/^90\d{10}$/.test(digits)) console.warn(`⚠️  WhatsApp numarası eksik ya da hatalı ("${cfg.whatsapp}"). site.config.json'a 90 ile başlayan 12 haneli numarayı yazın, ör. 905321234567.`)
const message = cfg.whatsappMessage.replaceAll('{name}', cfg.name)
const waLink = (text) => `https://wa.me/${digits || '90XXXXXXXXXX'}?text=${encodeURIComponent(text)}`
const wa = waLink(message)

// Fiyatlar: aylık ve yıllık (365 gün). Yıllığın aylık karşılığı ve kazancı buradan hesaplanır, sayfada elle yazılmaz.
const tl = (s) => Number(String(s).replace(/\./g, '').replace(',', '.'))
const fmt = (n) => Math.round(n).toLocaleString('tr-TR')
const monthly = tl(cfg.priceMonthly), yearly = tl(cfg.priceYearly)
if (!(monthly > 0) || !(yearly > 0)) throw new Error('site.config.json: priceMonthly ve priceYearly sayı olmalı (ör. "2.000", "15.000").')
if (yearly >= monthly * 12) throw new Error(`Yıllık fiyat (${cfg.priceYearly}) 12 aylık ödemeden (${fmt(monthly * 12)}) düşük olmalı.`)
const prices = {
  yearlyFull: fmt(monthly * 12), // 12 ay aylık ödenirse
  yearlyPerMonth: fmt(yearly / 12),
  yearlySaving: fmt(monthly * 12 - yearly),
  yearlySavingPct: String(Math.floor(((monthly * 12 - yearly) / (monthly * 12)) * 100)),
}
const waMonthly = waLink(`Merhaba, ${cfg.name} aylık paket (₺${cfg.priceMonthly}/ay) hakkında bilgi almak istiyorum.`)
const waYearly = waLink(`Merhaba, ${cfg.name} yıllık paket (₺${cfg.priceYearly}/yıl) hakkında bilgi almak istiyorum.`)

const mailAscii = cfg.email ? cfg.email.replace(/@(.+)$/, (_, d) => '@' + new URL(`https://${d}`).host) : ''
const mailHref = mailAscii ? `mailto:${mailAscii}?subject=${encodeURIComponent(cfg.name + ' hakkında bilgi')}` : ''
const contact = [
  cfg.phone && `<a href="tel:${esc(cfg.phone.replace(/\s/g, ''))}">${esc(cfg.phone)}</a>`,
  cfg.email && `<a href="${esc(mailHref)}">${esc(cfg.email)}</a>`,
  `<a href="${esc(wa)}" target="_blank" rel="noopener">WhatsApp</a>`,
].filter(Boolean).join(' · ')

// Google Tag Manager (site.config.json → gtmId). Boşsa hiçbir izleme kodu eklenmez.
const gtm = cfg.gtmId ?? ''
if (gtm && !/^GTM-[A-Z0-9]+$/.test(gtm)) throw new Error(`gtmId geçersiz: ${gtm}`)
const gtmHead = gtm ? `<!-- Google Tag Manager -->
  <script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');</script>
  <!-- /Google Tag Manager -->` : ''
const gtmBody = gtm ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${gtm}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>` : ''

// Telefon: gösterim ve tel: bağlantısı (0 ile başlıyorsa +90)
const phoneDigits = String(cfg.phone ?? '').replace(/\D/g, '')
const telHref = phoneDigits ? 'tel:+' + (phoneDigits.startsWith('0') ? '9' + phoneDigits : phoneDigits) : wa

const values = {
  waNumber: esc(`https://wa.me/${digits || '90XXXXXXXXXX'}`),
  phone: esc(cfg.phone || 'WhatsApp'),
  telHref: esc(telHref),
  gtmHead,
  gtmBody,
  name: esc(cfg.name),
  domain: esc(cfg.domain),
  domainUrl: esc(new URL(`https://${cfg.domain}`).host), // xn-- biçimi (önizleme botları/arama motorları için)
  company: esc(cfg.company),
  priceMonthly: esc(cfg.priceMonthly),
  priceNote: esc(cfg.priceNote),
  priceYearly: esc(cfg.priceYearly),
  priceYearlyNote: esc(cfg.priceYearlyNote),
  ...prices,
  waMonthly: esc(waMonthly),
  waYearly: esc(waYearly),
  year: String(new Date().getFullYear()),
  wa: esc(wa),
  contactLine: contact,
  mailHref: esc(mailHref),
  email: esc(cfg.email),
}

let html = readFileSync(join(root, 'src/index.html'), 'utf8')
html = html.replace(/\{\{(\w+)\}\}/g, (m, k) => {
  if (!(k in values)) throw new Error(`Şablonda bilinmeyen alan: ${m}`)
  return values[k]
})
// Önbellek: stil dosyası içeriğe göre sürümlenir; tarayıcı yeni sayfayı eski CSS ile birleştiremez
const cssHash = createHash('sha1').update(readFileSync(join(root, 'assets/site.css'))).digest('hex').slice(0, 10)
html = html.replaceAll('assets/site.css"', `assets/site.css?v=${cssHash}"`)

// Yapılandırılmış veri (JSON-LD): kuruluş, site, yazılım ürünü (fiyatlar) ve SSS — SSS metni sayfadakinden üretilir, ikisi hep aynı
const plain = (h) => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim()
const faq = [...html.matchAll(/<details><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)].map((m) => ({ q: plain(m[1]), a: plain(m[2]) }))
const site = `https://${values.domainUrl}/`
const features = [...html.matchAll(/<article class="card[^"]*"[^>]*>[\s\S]*?<h3>([\s\S]*?)<\/h3>/g)].map((m) => plain(m[1]))
const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': site + '#org', name: cfg.company, brand: { '@type': 'Brand', name: cfg.name }, url: site, logo: site + 'assets/brand/logo.png', email: cfg.email,
      contactPoint: { '@type': 'ContactPoint', contactType: 'sales', telephone: '+' + (phoneDigits.startsWith('0') ? '9' + phoneDigits : phoneDigits), email: cfg.email, availableLanguage: 'Turkish', areaServed: 'TR' } },
    { '@type': 'WebSite', '@id': site + '#website', url: site, name: cfg.name, inLanguage: 'tr-TR', publisher: { '@id': site + '#org' } },
    { '@type': 'SoftwareApplication', '@id': site + '#app', name: cfg.name, url: site, applicationCategory: 'BusinessApplication', applicationSubCategory: 'Salon randevu ve işletme yönetimi',
      operatingSystem: 'Web tarayıcısı (bilgisayar, tablet, telefon)', inLanguage: 'tr-TR', publisher: { '@id': site + '#org' },
      description: plain(html.match(/<p class="what-lead">([\s\S]*?)<\/p>/)?.[1] ?? ''),
      featureList: features,
      offers: [
        { '@type': 'Offer', name: 'Tam Paket · Aylık', price: String(monthly), priceCurrency: 'TRY', priceSpecification: { '@type': 'UnitPriceSpecification', price: String(monthly), priceCurrency: 'TRY', unitCode: 'MON', referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MON' } }, url: site + '#fiyat' },
        { '@type': 'Offer', name: 'Tam Paket · Yıllık (365 gün)', price: String(yearly), priceCurrency: 'TRY', priceSpecification: { '@type': 'UnitPriceSpecification', price: String(yearly), priceCurrency: 'TRY', unitCode: 'ANN', referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: 'ANN' } }, url: site + '#fiyat' },
      ] },
    { '@type': 'FAQPage', '@id': site + '#sss', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  ],
}
html = html.replace('<!--JSONLD-->', `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`)

const out = join(root, 'dist')
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
writeFileSync(join(out, 'index.html'), html)
cpSync(join(root, 'assets'), join(out, 'assets'), { recursive: true })
writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /panel/\nDisallow: /demo/\nDisallow: /api/\n\nSitemap: https://${values.domainUrl}/sitemap.xml\n`)
const today = new Date().toISOString().slice(0, 10)
writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${site}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url></urlset>\n`)
// GEO: yapay zekâ arama motorları için özet (llms.txt) — sayfadaki bilgilerden üretilir
writeFileSync(join(out, 'llms.txt'), `# ${cfg.name}

> ${plain(html.match(/<p class="what-lead">([\s\S]*?)<\/p>/)?.[1] ?? '')}

## Özet
- Ürün: ${cfg.name} — salonlar için online randevu ve işletme yönetimi programı (Türkçe, web tabanlı)
- Kimler için: kuaför, berber, güzellik merkezi, tırnak stüdyosu, cilt bakımı ve lazer, spa ve masaj, klinik, diyetisyen
- Fiyat: aylık ₺${cfg.priceMonthly} ya da yıllık ₺${cfg.priceYearly} (365 gün); tüm özellikler dahil, tek paket
- İletişim: ${cfg.phone} (telefon ve WhatsApp), ${cfg.email}
- Web: ${site}
- Canlı demo: ${site}demo/ (kayıt ve kurulum gerekmez; örnek salon paneli, adım adım rehberle)
- Üretici: ${cfg.company}

## Özellikler
${features.map((f) => '- ' + f).join('\n')}

## Sık sorulan sorular
${faq.map((f) => `### ${f.q}\n${f.a}`).join('\n\n')}
`)
console.log(`Site hazır → ${out}`)
