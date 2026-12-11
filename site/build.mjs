// Tanıtım sitesini üretir: site.config.json'daki ad, WhatsApp, fiyat… şablona yerleşir → dist/
// Kullanım: node site/build.mjs   (bağımlılık yok)
import { createHash } from 'node:crypto'
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { landings } from './src/landings.mjs'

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

// ── Ortak parçalar: alt bilgi, telefondaki sabit çağrı çubuğu, menü/animasyon/ölçüm betiği ─────────────────
// base: ana sayfada '' (bölüm bağlantıları #…), açılış sayfalarında '/' (ana sayfanın bölümlerine gider)
const arrow = '<svg class="ic" aria-hidden="true"><use href="#i-arrow"/></svg>'
const footer = (base) => `<footer class="foot">
    <div class="wrap">
      <div class="foot-in">
        <div>
          <img class="brand-logo" src="${base || ''}assets/brand/logo.png" alt="${values.name}" width="520" height="120" loading="lazy" />
          <p>Kuaför, berber ve güzellik salonları için online randevu, kasa ve müşteri yönetimi.</p>
        </div>
        <div>
          <h3>Ürün</h3>
          <ul><li><a href="${base}#nedir">${values.name} nedir?</a></li><li><a href="${base}#karsilastirma">Karşılaştırma</a></li><li><a href="${base}#ozellikler">Özellikler</a></li><li><a href="${base}#fiyat">Fiyat</a></li><li><a href="${base}#sss">Sık sorulanlar</a></li><li><a href="/demo/">Canlı demo</a></li></ul>
        </div>
        <div>
          <h3>Çözümler</h3>
          <ul>${landings.map((l) => `<li><a href="/${l.slug}/">${esc(l.label)}</a></li>`).join('')}</ul>
        </div>
        <div>
          <h3>İletişim</h3>
          <ul><li><a href="${values.telHref}">${values.phone}</a></li><li><a href="${values.wa}" target="_blank" rel="noopener">WhatsApp</a></li><li><a href="${values.mailHref}">${values.email}</a></li><li><a href="/panel/#/giris">Salon girişi</a></li></ul>
        </div>
      </div>
      <p class="foot-bottom">© ${values.year} ${values.company}. Tüm hakları saklıdır.</p>
    </div>
  </footer>`
const mobileCta = (waHref) => `<a class="wa-float" href="${waHref}" target="_blank" rel="noopener" aria-label="WhatsApp'tan yazın" data-loc="yuzen"><svg class="ic" aria-hidden="true"><use href="#i-wa"/></svg></a>
  <div class="mcta" data-loc="alt-cubuk"><a class="btn btn-dark" href="/demo/">Canlı demo</a><a class="btn btn-wa" href="${waHref}" target="_blank" rel="noopener"><svg class="ic" aria-hidden="true"><use href="#i-wa"/></svg>WhatsApp</a></div>`
// Ölçüm: WhatsApp, telefon, demo, e-posta ve panel tıklamaları dataLayer'a olay olarak gider (GTM → Google Ads dönüşümü).
const siteJs = `<script>
    (function () {
      var top = document.querySelector('.top'), btn = top && top.querySelector('.menu-btn');
      if (btn) {
        btn.addEventListener('click', function () { var o = top.classList.toggle('open'); btn.setAttribute('aria-expanded', String(o)); btn.setAttribute('aria-label', o ? 'Menüyü kapat' : 'Menüyü aç'); });
        top.querySelectorAll('.mnav a').forEach(function (a) { a.addEventListener('click', function () { top.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }); });
      }
    })();
    (function () {
      var els = document.querySelectorAll('.reveal');
      if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: 0.1 });
      els.forEach(function (e) { io.observe(e); });
    })();
    (function () {
      var m = document.querySelector('.mcta'); if (!m) return;
      document.body.classList.add('has-mcta');
      var on = false; function f() { var s = window.scrollY > 480; if (s !== on) { on = s; m.classList.toggle('on', s); } }
      window.addEventListener('scroll', f, { passive: true }); f();
    })();
    (function () {
      window.dataLayer = window.dataLayer || [];
      document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
        var h = a.getAttribute('href') || '', ev = null;
        if (/wa\\.me\\//.test(h)) ev = 'whatsapp_click';
        else if (/^tel:/.test(h)) ev = 'phone_click';
        else if (/^mailto:/.test(h)) ev = 'email_click';
        else if (/(^|\\/)demo\\/?$/.test(h.split('#')[0])) ev = 'demo_click';
        else if (/(^|\\/)panel\\//.test(h)) ev = 'panel_click';
        if (!ev) return;
        var box = a.closest('[data-loc], section[id], header, footer, section');
        var loc = box ? (box.getAttribute('data-loc') || box.id || box.tagName.toLowerCase()) : '';
        window.dataLayer.push({ event: ev, cta_location: loc, page_path: location.pathname });
      }, true);
    })();
  </script>`
values.solutions = landings.map((l) => `<a href="/${l.slug}/">${esc(l.label)}${arrow}</a>`).join('')
values.footer = footer('')
values.mobileCta = mobileCta(values.wa)
values.siteJs = siteJs
const fill = (tpl, vals) => tpl.replace(/\{\{(\w+)\}\}/g, (m, k) => {
  if (!(k in vals)) throw new Error(`Şablonda bilinmeyen alan: ${m}`)
  return vals[k]
})

const indexSrc = readFileSync(join(root, 'src/index.html'), 'utf8')
let html = fill(indexSrc, values)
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

// ── Açılış sayfaları: /<slug>/index.html ───────────────────────────────────────
const icons = indexSrc.match(/<svg width="0" height="0"[\s\S]*?<\/svg>/)[0]
const landingSrc = readFileSync(join(root, 'src/landing.html'), 'utf8')
const priced = (t) => t.replaceAll('{{priceMonthly}}', cfg.priceMonthly).replaceAll('{{priceYearly}}', cfg.priceYearly)
for (const l of landings) {
  if (l.title.length > 60) console.warn(`⚠️  ${l.slug}: başlık ${l.title.length} karakter (Google ~60'tan sonrasını keser)`)
  if (l.description.length > 160) console.warn(`⚠️  ${l.slug}: açıklama ${l.description.length} karakter`)
  const url = `${site}${l.slug}/`
  const faqItems = l.faq.map((f) => ({ q: priced(f.q), a: priced(f.a) }))
  const lpWa = esc(waLink(l.waText))
  const vals = {
    ...values,
    icons,
    lpTitle: esc(l.title), lpDescription: esc(l.description), lpUrl: esc(url), lpLabel: esc(l.label),
    lpEyebrow: esc(l.eyebrow), lpH1: esc(l.h1), lpH1Accent: esc(l.h1Accent), lpLead: l.lead,
    lpShot: l.shot, lpShotAlt: esc(l.shotAlt), lpWa,
    lpPains: l.pains.map((x) => `<article class="pain reveal"><span class="q">Sorun</span><h3>${esc(x.t)}</h3><p>${esc(x.p)}</p></article>`).join('\n          '),
    lpFeatures: l.features.map((x) => `<article class="card reveal"><span class="ib"><svg class="ic" aria-hidden="true"><use href="#${x.icon}"/></svg></span><h3>${esc(x.t)}</h3><p>${esc(x.p)}</p></article>`).join('\n          '),
    lpFaq: faqItems.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('\n          '),
    lpRelated: [...landings.filter((x) => x !== l).map((x) => `<a href="/${x.slug}/">${esc(x.label)}${arrow}</a>`)].join(''),
    footer: footer('/'),
    mobileCta: mobileCta(lpWa),
  }
  let page = fill(landingSrc, vals)
  page = page.replaceAll('/assets/site.css"', `/assets/site.css?v=${cssHash}"`)
  const pageLd = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebPage', '@id': url + '#sayfa', url, name: l.title, description: l.description, inLanguage: 'tr-TR',
        isPartOf: { '@id': site + '#website' }, about: { '@id': site + '#app' }, breadcrumb: { '@id': url + '#konum' },
        primaryImageOfPage: { '@type': 'ImageObject', url: `${site}assets/shots/${l.shot}.webp` } },
      { '@type': 'BreadcrumbList', '@id': url + '#konum', itemListElement: [
        { '@type': 'ListItem', position: 1, name: cfg.name, item: site },
        { '@type': 'ListItem', position: 2, name: l.label, item: url },
      ] },
      { '@type': 'SoftwareApplication', '@id': site + '#app', name: cfg.name, url: site, applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web tarayıcısı (bilgisayar, tablet, telefon)', inLanguage: 'tr-TR',
        offers: [
          { '@type': 'Offer', name: 'Tam Paket · Aylık', price: String(monthly), priceCurrency: 'TRY', url: url + '#fiyat' },
          { '@type': 'Offer', name: 'Tam Paket · Yıllık (365 gün)', price: String(yearly), priceCurrency: 'TRY', url: url + '#fiyat' },
        ] },
      { '@type': 'FAQPage', '@id': url + '#sss', mainEntity: faqItems.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    ],
  }
  page = page.replace('<!--JSONLD-->', `<script type="application/ld+json">${JSON.stringify(pageLd).replace(/</g, '\\u003c')}</script>`)
  mkdirSync(join(out, l.slug), { recursive: true })
  writeFileSync(join(out, l.slug, 'index.html'), page)
}
writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /panel/\nDisallow: /demo/\nDisallow: /api/\n\nSitemap: https://${values.domainUrl}/sitemap.xml\n`)
const today = new Date().toISOString().slice(0, 10)
writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>${site}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>\n${landings.map((l) => `<url><loc>${site}${l.slug}/</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`).join('\n')}\n</urlset>\n`)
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

## Çözüm sayfaları
${landings.map((l) => `- [${l.label}](${site}${l.slug}/): ${l.description}`).join('\n')}

## Sık sorulan sorular
${faq.map((f) => `### ${f.q}\n${f.a}`).join('\n\n')}
`)
console.log(`Site hazır → ${out}`)
