# RandevunHazır · Google Ads stratejisi (günlük ₺20)

## 1. Özet

- **Bütçe:** Günde ₺20 (ayda yaklaşık ₺600). Bu bütçe tek bir kanalı iyi beslemeye yeter.
- **Kanal:** Bütün para **Google aramaya** gider. Görüntülü reklam, YouTube ve arama ortakları kapalı.
- **Kime gösterilir:** Yalnız "kuaför randevu programı", "berber randevu sistemi" gibi **satın alma niyeti yüksek** aramalarda.
- **Açılış sayfaları:** Her reklam grubunun kendi sayfası var. Böylece kalite puanı yükselir ve aynı paraya daha çok tıklama gelir.
- **Hedef eylem:** Ziyaretçi **WhatsApp'tan yazsın, arasın** ya da **canlı demoyu açsın**. Üçü de dönüşüm olarak ölçülür.
- **Beklenti (tahmini):** Tıklama başı ₺4–8 ile günde 3–5 tıklama, ayda 90–150 tıklama. Bunun %5–10'unun WhatsApp mesajı ya da arama olması hedeflenir.
- **Getiri hesabı:** Tek bir yıllık satış (₺15.000) 25 aylık reklam bütçesini karşılar.

| Reklam grubu | Açılış sayfası | Maks. TBM |
|---|---|---|
| Kuaför Programı | /kuafor-randevu-programi/ | ₺6 |
| Berber Programı | /berber-randevu-programi/ | ₺6 |
| Güzellik Merkezi Programı | /guzellik-merkezi-programi/ | ₺6 |
| Online Randevu Sistemi | /online-randevu-sistemi/ | ₺5 |
| Salon Yönetim Programı | /salon-yonetim-programi/ | ₺5 |
| Marka | / (ana sayfa) | ₺2 |

**Görüntülü reklam kampanyası:** Yeniden pazarlama için görseller ve metinler hazır, ama kampanya **duraklatılmış** olarak yüklenir. Günlük bütçe ₺40'ı geçince açın (bkz. 7. bölüm).

## 2. Yüklemeden önce (sırası önemli)

1. **Site yayında olmalı.** Reklamların gittiği beş açılış sayfası ve reklam görselleri canlıda olmalı. Aksi hâlde reklamlar "hedef çalışmıyor" gerekçesiyle reddedilir.
2. **Dönüşüm takibini kurun** (3. bölüm). Ölçüm olmadan hangi kelimenin müşteri getirdiği bilinmez.
3. **Ödeme bilgisi ve fatura:** Google Ads hesabında ödeme yöntemi tanımlı olmalı.

## 3. Dönüşüm takibi (Google Etiket Yöneticisi, GTM-W8SK7C62)

Site bu olayları kendiliğinden gönderiyor; sizin yalnız Google Ads ve GTM tarafını bağlamanız gerekiyor.

| Olay (dataLayer) | Ne zaman | Google Ads'te |
|---|---|---|
| `whatsapp_click` | Sitede ya da demoda WhatsApp bağlantısına tıklanınca | **Birincil** dönüşüm: "WhatsApp mesajı" |
| `phone_click` | Telefon numarasına tıklanınca | **Birincil** dönüşüm: "Telefon araması" |
| `demo_click` | "Canlı demo" bağlantısına tıklanınca | İkincil: "Demo tıklaması" |
| /demo/ sayfa görüntüleme | Demo açılınca (demoda da GTM var) | İkincil: "Demo açıldı" |
| `email_click`, `panel_click` | E-posta ve salon girişi | Yalnız gözlem; dönüşüm yapmayın |

Her olayla birlikte `cta_location` gelir: tıklanan yer (hero, alt-cubuk, iletisim, demo-serit, demo-rehber…). Hangi butonun işe yaradığını buradan görürsünüz.

**Kurulum adımları:**

1. **Google Ads'te dönüşümleri oluşturun:** *Hedefler → Dönüşümler → Yeni dönüşüm işlemi → Web sitesi → Manuel kurulum*. "WhatsApp mesajı", "Telefon araması" ve "Demo açıldı" adında üç işlem açın.
   - Kategori: "Potansiyel müşteri" / "İletişim".
   - Sayım: **Bir**.
   - Değer: WhatsApp ₺300, telefon ₺300, demo ₺50.
   - Her işlemin **Dönüşüm kimliğini** ve **Dönüşüm etiketini** not edin.
2. **GTM'de tetikleyicileri oluşturun:**
   - **Etiketler → Yeni → Dönüşüm Bağlayıcı**, tetikleyici: Tüm Sayfalar.
   - **Tetikleyiciler → Yeni → Özel Etkinlik**: etkinlik adı `whatsapp_click`. Aynısını `phone_click` için de yapın.
   - **Tetikleyiciler → Yeni → Sayfa Görüntüleme**: Page Path, `/demo/` ile başlar.
3. **GTM'de dönüşüm etiketlerini ekleyin:** Her tetikleyici için **Google Ads Dönüşüm İzleme** etiketi açıp 1. adımdaki kimliği ve etiketi girin.
4. **Yayınlayın ve test edin:**
   - GTM **Önizleme**'yi açın, siteye gidip WhatsApp butonuna basın; etiket "Tetiklendi" görünmeli.
   - Ardından **Gönder → Yayınla**.
5. **Yeniden pazarlama hazırlığı:** Google Ads'te *Araçlar → Kitle yöneticisi → Google etiketi*'ni kurun ve "Site ziyaretçileri (30 gün)" listesini oluşturun.

## 4. Yükleme

*Google Ads → Araçlar → Toplu işlemler → Yüklemeler → (+)*. Dosyaları **şu sırayla** yükleyin; her birinde önce **Önizle**, sonra **Uygula**:

1. `campaign_template.xlsx`: 2 kampanya, ikisi de **Duraklatılmış**.
2. `ad_group_template.xlsx`: 7 reklam grubu.
3. `keyword_template.xlsx`: 53 anahtar kelime (sıralı + tam eşleme, geniş eşleme yok).
4. `ad_group_negative_keyword_template.xlsx`: 67 negatif kelime (kampanya geneli + gruplar arası).
5. `responsive_search_ad_template.xlsx`: 6 duyarlı arama reklamı, her birinde 15'e kadar başlık ve 4 açıklama.
6. `responsive_display_ad_template.xlsx`: 1 görüntülü reklam (hazırda bekleyen kampanya için).

Önizlemede hata çıkarsa bana iletin. Yükleme hatasız bitince 5. bölümdeki ayarları yapıp **arama kampanyasını etkinleştirin**.

> Dosyaları yeniden üretmek için: `python3 google/doldur.py`. Boş şablonlar `google/bos-sablonlar/` içinde. Metinleri değiştirmek için betikteki listeleri düzenleyin; karakter sınırlarını betik denetler.

## 5. Şablonda olmayan ayarlar (elle, kampanya ayarlarından)

- **Konum seçeneği:** "Hedeflenen konumlarda **bulunan** ya da düzenli olarak bulunan kişiler". "İlgilenen kişiler" seçeneğini kapatın; yurt dışından gelen alakasız tıklamaları önler.
- **Reklam planlaması:** Pazartesi–cumartesi 08:30–21:00. Salon sahipleri mesai içinde ve akşam arar; gece tıklamaları düşük kaliteli olur. Pazar günü kapalı; veri biriktikçe açmayı değerlendirin.
- **Görüntülü Reklam Ağı genişletmesi ve arama ortakları:** Kapalı (şablonda yalnız "Google search" seçili).
- **Otomatik uygulanan öneriler:** *Öneriler → Otomatik uygula*'da hepsini kapatın. Google'ın bütçeyi artırmasını ve geniş eşleme eklemesini engeller.
- **Hesap düzeyi öğeler (uzantılar):** Reklamı büyütür, tıklama oranını artırır, ek ücret yoktur.
  - **Site bağlantıları:**
    - "Canlı demoyu deneyin" → /demo/ ("Kayıt olmadan açılır" / "Örnek salonda her şeyi deneyin")
    - "Fiyatlar" → /#fiyat ("Aylık ₺2.000" / "Yıllık ₺15.000, tek ödeme")
    - "Online randevu sistemi" → /online-randevu-sistemi/ ("7/24 randevu bağlantısı" / "QR afiş hazır")
    - "Sık sorulan sorular" → /#sss ("Kurulum, fiyat, güvenlik" / "Merak edilenler")
  - **Ek açıklamalar:** Kurulum yok · Canlı demo · WhatsApp hatırlatma · Türkçe destek · Tüm özellikler dahil · Telefon ve tablette
  - **Yapılandırılmış snippet:** *Türler:* Kuaför, Berber, Güzellik merkezi, Tırnak stüdyosu, Cilt bakımı, Spa
  - **Arama öğesi:** 0507 850 52 87. Yalnız reklam planlamasıyla aynı saatlerde gösterin.
  - **Fiyat öğesi:** "Aylık paket ₺2.000 / ay", "Yıllık paket ₺15.000 / yıl"
  - **İşletme adı ve logo:** RandevunHazır, `/assets/reklam/logo-kare-512x512.png`
  - **Resim öğesi:** `/assets/reklam/kare-1200x1200.png` ve `yatay-1200x628.png`

## 6. Teklif stratejisi ve ilk 8 hafta

| Dönem | Yapılacak |
|---|---|
| 1–2. hafta | **Manuel TBM.** Gösterim payı düşükse ilgili grubun TBM'sini ₺1 artırın, tıklama başı ₺10'u aşıyorsa düşürün. Her gün **Arama terimleri** raporuna bakıp alakasız aramaları negatife ekleyin. |
| 3–4. hafta | Dönüşüm getirmeyen ve ₺50'den fazla harcayan kelimeleri duraklatın. Reklam gücü "Zayıf" olan reklamlarda düşük performanslı başlıkları değiştirin. |
| 15–30 dönüşüm sonrası | Teklif stratejisini **Dönüşümleri en üst düzeye çıkar** yapın. 2 hafta sonra hedef EBM ekleyin (gerçekleşen EBM'nin ~%120'si). |
| Bütçe ≥ ₺40/gün | Görüntülü yeniden pazarlama kampanyasını açın; kitle: "Site ziyaretçileri (30 gün)". Satın alanları hariç tutun. |

**Haftalık 10 dakikalık kontrol:**
1. Arama terimleri raporundaki alakasız aramaları negatife ekleyin.
2. Dönüşüm başı maliyeti grup bazında karşılaştırın; iyi grubun TBM'sini artırıp kötüsünü düşürün.
3. Bütçe günün erken saatinde bitiyorsa en pahalı ve dönüşümsüz kelimeleri kısın.
4. WhatsApp'tan gelen her talebi "nereden buldunuz?" sorusuyla doğrulayın.

## 7. Neden bu kurulum?

- **Tek arama kampanyası:** ₺20, birkaç kampanyaya bölünürse hiçbiri öğrenecek kadar veri toplayamaz.
- **Sıralı ve tam eşleme:** Geniş eşleme bu bütçeyi "kuaför randevu al" gibi müşteri aramalarına harcar. Biz salon sahibini hedefliyoruz, salona randevu almak isteyeni değil.
- **Negatif liste:**
  - Hastane ve devlet randevuları (MHRS, e-Devlet, ehliyet…)
  - İş arayanlar
  - Saç kesimi arayan müşteriler
  - Ücretsiz ya da korsan yazılım arayanlar
  - Gruplar arası yönlendirme: "berber" araması kuaför sayfasına değil, berber sayfasına gider.
- **Konuya özel açılış sayfası:** Arama metni, reklam başlığı ve sayfa başlığı aynı olunca kalite puanı yükselir, tıklama başı maliyet düşer.
- **Manuel TBM ile başlamak:** Yeni hesapta otomatik teklif, veri olmadan pahalı tıklamalar alabilir. Dönüşüm verisi oluşunca otomatik teklife geçilir.
- **Telefonda sabit "Demo / WhatsApp" çubuğu:** Ziyaretçilerin çoğu telefondan gelir; harekete geçme butonu her an görünür.

## 8. SEO ve GEO (ücretsiz trafik)

- **Google Search Console:** *Site haritaları* bölümünde `sitemap.xml`'i yeniden gönderin; artık ana sayfa ve beş çözüm sayfası var. Her yeni sayfa için *URL denetimi → Dizine eklenmesini iste*.
- **Google İşletme Profili:** "Yazılım şirketi" kategorisiyle açın. Web sitesi olarak ana sayfayı, hizmetler bölümüne beş çözüm sayfasını ekleyin.
- **Yapay zekâ aramaları (GEO):** `llms.txt` ürünü, fiyatı, çözüm sayfalarını ve sık sorulan soruları özetliyor. Sayfalardaki yapılandırılmış veri (SSS, içerik haritası, yazılım ürünü ve fiyat) ChatGPT, Gemini ve Google'ın yapay zekâ özetleri tarafından okunur.
- **Bağlantı kazanma:** İlk müşterilerden Google yorumu isteyin. Sektör dernekleri ve yerel işletme rehberlerine site bağlantısını ekletin.
