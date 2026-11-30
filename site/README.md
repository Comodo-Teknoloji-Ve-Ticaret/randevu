# Tanıtım sitesi

Bağımlılıksız statik site. Ad, alan adı, WhatsApp numarası ve fiyat tek yerde: `site.config.json`.

```bash
node site/build.mjs                       # → site/dist/
cd site/dist && python3 -m http.server 5320   # yerelde bak: http://127.0.0.1:5320
```

- `whatsapp`: 90 ile başlayan 12 hane (ör. `905321234567`). Boşsa derleme uyarı verir.
- `phone` / `email` doluysa alt bilgide görünür.
- Ekran görüntüleri `assets/shots/` altında (demo salon "Studio Lara"). Font (Plus Jakarta Sans, OFL) siteyle birlikte barındırılır; Google'a istek gitmez.

Yayına alırken: site alan adının köküne, uygulama `/panel` gibi bir yola ya da alt alan adına taşınacak (bkz. `frontend/Caddyfile`).

## Tanıtım videosu

`assets/video/tanitim.mp4` (1920×1080, ~40 sn, seslendirmeli) + `tanitim-poster.webp`. Sahneler `video/director.html`'de çizilir;
ad, fiyat ve alan adı `site.config.json`'dan, konuşma metni ve ses `video/narration.json`'dan gelir
(macOS `say`, Yelda sesi). Sahne süreleri konuşmaya göre ayarlanır, ses tek parça karıştırılıp AAC'ye çevrilir ve
`video/mux.swift` ile videoya eklenir. Metin, ad ya da fiyat değişince yeniden üretin:

```bash
node site/video/render.mjs                  # ~20 sn, sesli (--silent: sessiz); Chrome'un WebCodecs kodlayıcısıyla kare kare H.264 → MP4 (ffmpeg gerekmez)
node site/video/render.mjs --stills 3,10,31 # kontrol için tek kareler → site/video/stills/
node site/build.mjs
```

Not: Ekransız (headless) Chrome'un `<video>` öğesi bu dosyayı yalnız arka planla çizebiliyor; bu bir test kısıtı.
Dosyayı doğrulamak için macOS'te `qlmanage -t` ya da QuickTime kullanın.
Uygulama ekranları değişirse `assets/shots/` ve `video/frames/` görüntülerini yeniden alın (ekranlarda ürün adı da görünür).
Tasarım: sıcak kırık beyaz zemin (#F6F5F1), koyu yeşil-turkuaz paneller (#0D2F2B / düğme #134A41), WhatsApp yeşili #15803D; tüm renk çiftleri ≥5:1.
Görseller ekran görüntüsü değil, HTML ile çizilmiş arayüz kartlarıdır (panel kartı, randevu telefonu) — her ekranda net.
Önbellek: site.css içerik özetiyle sürümlenir (?v=…); sunucu index.html'leri her seferinde doğrular (deploy/site.web.config).
Fiyat tek kartta; aylık/yıllık seçimi JS gerektirmez (radyo + CSS).
Telefon ekranları (`assets/shots/tel-*.webp`) tek komutla yeniden alınır:
`cd frontend && npx vite --port 5317` açıkken `node scripts/site-phone-shots.mjs`.

Fiyatlar `site.config.json`'da: `priceMonthly` ve `priceYearly` (365 gün). Yıllığın aylık ortalaması, 12 aylık
karşılığı ve kazanç derlemede hesaplanır; yıllık, 12 aylık ödemeden pahalıysa derleme hata verir.
Animasyonlar (`.reveal`) yalnız JS açıksa ve "hareketi azalt" seçili değilse çalışır.

Sektör kartlarındaki fotoğraflar (`assets/sektor/*.webp`, 420×560) CC0 lisanslıdır (ticari kullanım serbest, atıf gerekmez),
Openverse üzerinden StockSnap ve rawpixel kaynaklarından alındı: kuaför "Hairdresser Cut", berber "Barber Razor",
güzellik "Makeup Brush", tırnak "Pink Nail", cilt "Woman Skin", klinik "Chair Dentist", diyetisyen "Salad Lettuce" (StockSnap), spa "Free back massage spa image" (rawpixel).

SEO/GEO: başlık ve açıklama arama terimlerine göre; JSON-LD (Organization, WebSite, SoftwareApplication + aylık/yıllık Offer,
FAQPage) derlemede sayfadaki SSS ve özelliklerden üretilir; `llms.txt` (yapay zekâ arama motorları için özet), sitemap lastmod,
robots.txt (/panel/ ve /api/ dizine kapalı). Paylaşım görseli `assets/og.png`: `node frontend/scripts/site-og-image.mjs`.
