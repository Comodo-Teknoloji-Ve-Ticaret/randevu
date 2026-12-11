"""Google Ads toplu yükleme şablonlarını RandevunHazır kampanyasıyla doldurur.

Kullanım:  python3 google/doldur.py
Boş şablonlar google/bos-sablonlar/ içinde durur; bu betik onları okuyup doldurulmuş hâllerini google/ altına yazar.
Karakter sınırları (başlık 30, açıklama 90, yol 15, uzun başlık 90, işletme adı 25) yazmadan önce denetlenir.
Strateji ve gerekçeler: google/STRATEJI.md
"""
from pathlib import Path
import openpyxl

ROOT = Path(__file__).resolve().parent
BLANK = ROOT / 'bos-sablonlar'
SITE = 'https://randevunhazır.com'

# ── Kampanyalar ──────────────────────────────────────────────────────────────
SEARCH = 'Arama | Salon Yazılımı | TR'
DISPLAY = 'Görüntülü | Yeniden Pazarlama | TR'
UTM = 'utm_source=google&utm_medium=cpc&utm_campaign={c}&utm_term={{keyword}}&utm_content={{adgroupid}}'

campaigns = [
    {  # Tüm 20 TL buraya: yalnız Google arama, yüksek niyetli kelimeler, elle TBM (bütçe ve tıklama maliyeti kontrolde)
        'Campaign status': 'Paused', 'Campaign': SEARCH, 'Campaign type': 'Search', 'Networks': 'Google search',
        'Budget': '20.00', 'Delivery method': 'Standard', 'Budget type': 'Daily', 'Bid strategy type': 'Manual CPC',
        'Language': 'tr', 'Location': 'Turkiye', 'Label': 'randevunhazir',
        'Final URL suffix': UTM.format(c='arama_salon_yazilimi'), 'EU political ads': 'No',
    },
    {  # Hazırda bekler: bütçe günde 40 TL'yi geçince ve yeniden pazarlama listesi ~100 kişiye ulaşınca açılır
        'Campaign status': 'Paused', 'Campaign': DISPLAY, 'Campaign type': 'Display', 'Networks': 'Display Network',
        'Budget': '10.00', 'Delivery method': 'Standard', 'Budget type': 'Daily', 'Bid strategy type': 'Maximize clicks',
        'Language': 'tr', 'Location': 'Turkiye', 'Label': 'randevunhazir; hazirda-bekliyor',
        'Final URL suffix': UTM.format(c='goruntulu_yeniden_pazarlama').replace('&utm_term={keyword}', ''), 'EU political ads': 'No',
    },
]

# ── Reklam grupları: her biri kendi açılış sayfasına gider ─────────────────────
groups = {
    'Kuaför Programı': {'cpc': '6.00', 'url': f'{SITE}/kuafor-randevu-programi/', 'path': ('kuafor', 'randevu')},
    'Berber Programı': {'cpc': '6.00', 'url': f'{SITE}/berber-randevu-programi/', 'path': ('berber', 'randevu')},
    'Güzellik Merkezi Programı': {'cpc': '6.00', 'url': f'{SITE}/guzellik-merkezi-programi/', 'path': ('guzellik', 'merkezi')},
    'Online Randevu Sistemi': {'cpc': '5.00', 'url': f'{SITE}/online-randevu-sistemi/', 'path': ('online', 'randevu')},
    'Salon Yönetim Programı': {'cpc': '5.00', 'url': f'{SITE}/salon-yonetim-programi/', 'path': ('salon', 'yonetim')},
    'Marka': {'cpc': '2.00', 'url': f'{SITE}/', 'path': ('salon', 'randevu')},
}
DISPLAY_GROUP = 'Site Ziyaretçileri'

# ── Anahtar kelimeler (P: sıralı eşleme, E: tam eşleme). Geniş eşleme yok: 20 TL'lik bütçe alakasız aramaya gitmesin.
P, E = 'Phrase match', 'Exact match'
keywords = {
    'Kuaför Programı': [
        ('kuaför randevu programı', P), ('kuaför randevu sistemi', P), ('kuaför programı', P), ('kuaför yazılımı', P),
        ('kuaför randevu uygulaması', P), ('kuaför salon programı', P), ('kuaför adisyon programı', P),
        ('bayan kuaför programı', P), ('kuaför müşteri takip programı', P), ('kuaför randevu programı', E),
        ('kuaför programı', E),
    ],
    'Berber Programı': [
        ('berber randevu programı', P), ('berber randevu sistemi', P), ('berber randevu uygulaması', P),
        ('berber programı', P), ('berber yazılımı', P), ('erkek kuaförü randevu programı', P),
        ('berber online randevu', P), ('berber dükkanı programı', P), ('berber randevu programı', E),
        ('berber randevu sistemi', E),
    ],
    'Güzellik Merkezi Programı': [
        ('güzellik merkezi programı', P), ('güzellik salonu programı', P), ('güzellik merkezi randevu programı', P),
        ('güzellik salonu randevu sistemi', P), ('güzellik merkezi yazılımı', P), ('güzellik merkezi müşteri takip programı', P),
        ('cilt bakım merkezi programı', P), ('lazer epilasyon randevu programı', P), ('tırnak salonu randevu programı', P),
        ('spa randevu programı', P), ('güzellik merkezi programı', E),
    ],
    'Online Randevu Sistemi': [  # genel terimler yalnız tam eşleme: "randevu sistemi" MHRS, ehliyet vb. aramalara kaymasın
        ('salon randevu programı', P), ('salon randevu sistemi', P), ('salon online randevu sistemi', P),
        ('online randevu sistemi', E), ('online randevu programı', E), ('randevu takip programı', E),
        ('randevu yönetim sistemi', E), ('işletmeler için randevu sistemi', E), ('randevu programı', E),
    ],
    'Salon Yönetim Programı': [
        ('salon yönetim programı', P), ('salon yönetim yazılımı', P), ('salon adisyon programı', P),
        ('kuaför kasa programı', P), ('salon prim hesaplama', P), ('salon stok takip programı', P),
        ('salon müşteri takip programı', P), ('salon programı', E),
    ],
    'Marka': [
        ('randevunhazır', E), ('randevun hazır', E), ('randevunhazir', E), ('randevunhazır', P),
    ],
}

# ── Negatif kelimeler ─────────────────────────────────────────────────────────
# Kampanya geneli: devlet/hastane randevuları, iş arayanlar, müşteri (randevu alan) aramaları, ücretsiz/korsan yazılım
campaign_negatives = [
    'mhrs', 'hastane', 'doktor', 'e-devlet', 'edevlet', 'nüfus', 'pasaport', 'vize', 'ehliyet', 'tüvtürk', 'muayene',
    'noter', 'tapu', 'sgk', 'vergi', 'konsolosluk', 'banka', 'kargo', 'aşı',
    'iş ilanı', 'eleman', 'iş ara', 'kalfa', 'çırak', 'maaş', 'kurs', 'kursu', 'eğitimi', 'sertifika', 'staj',
    'yakınımda', 'en yakın', 'randevu al', 'randevu almak', 'nasıl randevu', 'saç kesimi', 'saç modeli',
    'ücretsiz', 'bedava', 'crack', 'apk', 'full', 'torrent', 'github', 'kaynak kod', 'php', 'script', 'wordpress',
    'excel', 'şablon', 'ödev', 'proje', 'malzeme', 'toptan', 'koltuk', 'makine',
]
# Reklam grupları arası yönlendirme: arama, en uygun gruba ve açılış sayfasına düşsün
group_negatives = {
    'Kuaför Programı': ['berber', 'erkek kuaförü', 'güzellik merkezi', 'güzellik salonu'],
    'Berber Programı': ['bayan kuaför', 'kadın kuaförü', 'güzellik'],
    'Online Randevu Sistemi': ['kuaför', 'berber', 'güzellik'],
    'Salon Yönetim Programı': ['randevu'],
}

# ── Duyarlı arama reklamları: 15 başlık (≤30), 4 açıklama (≤90) ───────────────
common_h = ['Canlı Demoyu Hemen Deneyin', 'Aylık ₺2.000, Tüm Özellikler', 'Yıllık ₺15.000 Tek Ödeme',
            'Kurulum Yok, Aynı Gün Başlayın', 'Telefon, Tablet, Bilgisayar', 'WhatsApp Hatırlatma Dahil']
ads = {
    'Kuaför Programı': {
        'h': ['Kuaför Randevu Programı', 'Kuaförler İçin Online Randevu', 'Boya Formülü Müşteri Kartında',
              'Kasa ve Prim Kendiliğinden', 'Müşteri 7/24 Randevu Alsın', 'Telefon Trafiği Azalsın',
              'Personel Bazlı Takvim', 'Gelmeyen Müşteri Azalsın', 'RandevunHazır Kuaför Paneli'] + common_h,
        'd': ['Müşterileriniz boş saati görüp 7/24 randevu alsın; takvim, kasa ve prim tek panelde.',
              'Boya formülü, müşteri geçmişi, adisyon ve stok aynı yerde. Kayıt olmadan demoyu açın.',
              'WhatsApp hatırlatmasıyla randevusunu unutan azalır. Aylık ₺2.000, kurulum desteğiyle.',
              'Kuaförünüze özel randevu bağlantısı ve QR afiş aynı gün hazır. Hemen bilgi alın.'],
    },
    'Berber Programı': {
        'h': ['Berber Randevu Programı', 'Berberler İçin Online Randevu', 'Sıra Beklemek Bitsin',
              'Müşteri Ustasını Seçsin', 'Usta Primi Kendiliğinden', 'Boş Koltuk Saatleri Dolsun',
              'Randevusuz Müşteri de Kayıtlı', 'Günlük Ciro ve Doluluk', 'RandevunHazır Berber Paneli'] + common_h,
        'd': ['Müşteri dükkânda beklemeden saatini online seçsin; ustaların günü tek takvimde.',
              'Saç, sakal ve paket hizmetler; adisyon, kasa ve usta primi aynı panelde. Demoyu açın.',
              'WhatsApp hatırlatmasıyla gelmeyen ve geç kalan azalır. Aylık ₺2.000, tüm özellikler.',
              'Dükkânınıza özel randevu bağlantısı ve QR afiş aynı gün hazır. Hemen bilgi alın.'],
    },
    'Güzellik Merkezi Programı': {
        'h': ['Güzellik Merkezi Programı', 'Güzellik Salonu Randevu', 'Seans Paketi Takibi',
              'Kalan Seans Otomatik Düşer', 'Lazer ve Cilt Bakımı İçin', 'Tırnak Stüdyosu İçin Uygun',
              'Uzman Bazlı Takvim', 'Instagram\'dan Randevu Alın', 'RandevunHazır Güzellik Paneli'] + common_h,
        'd': ['Lazer, cilt bakımı ve tırnak randevuları uzmana göre; paket seansları kendiliğinden düşer.',
              'Müşteri kartında notlar, önceki işlemler ve kalan seanslar. Kayıt olmadan demoyu açın.',
              'Seans aralarında WhatsApp hatırlatma gider, müşteri kaçmaz. Aylık ₺2.000, tüm özellikler.',
              'Merkezinize özel randevu bağlantısını Instagram\'a ekleyin; randevular 7/24 gelsin.'],
    },
    'Online Randevu Sistemi': {
        'h': ['Salonlar İçin Online Randevu', 'Online Randevu Sistemi', 'Müşteri 7/24 Randevu Alsın',
              'Size Özel Randevu Bağlantısı', 'QR Afiş Hazır Gelir', 'Uygulama İndirmek Gerekmez',
              'Dolu Saat Seçilemez', 'Onaylı ya da Otomatik Randevu', 'RandevunHazır Online Randevu'] + common_h,
        'd': ['Salonunuza özel bağlantı ve QR kod; müşteri hizmeti, personeli ve boş saati kendisi seçer.',
              'Instagram, Google ve WhatsApp\'tan gelen müşteri o an randevu alsın. Demoyu hemen açın.',
              'Yarınki randevulara WhatsApp hatırlatması tek ekrandan. Aylık ₺2.000, tüm özellikler.',
              'Kuaför, berber, güzellik ve bakım salonları için. Kurulum yok, aynı gün başlayın.'],
    },
    'Salon Yönetim Programı': {
        'h': ['Salon Yönetim Programı', 'Adisyon, Kasa ve Gün Sonu', 'Personel Primi Otomatik',
              'Stok Takibi ve Uyarı', 'Veresiye Takibi Kolay', 'Raporlar ve CSV Dışa Aktarma',
              'Kişiye Özel Yetkiler', 'Ay Sonu Hesabı Hazır', 'RandevunHazır Salon Paneli'] + common_h,
        'd': ['Randevu, adisyon, kasa, gider, prim ve stok tek panelde; ay sonu hesabı kendiliğinden.',
              'Nakit, kart, havale ve veresiye ayrı; gün sonunda kasa karşılaştırılır. Demoyu hemen açın.',
              'Resepsiyon kasayı, personel yalnız kendi primini görür. Aylık ₺2.000, tüm özellikler.',
              'Kuaför ve güzellik salonları için. Kurulum yok; telefon, tablet ve bilgisayarda çalışır.'],
    },
    'Marka': {
        'h': ['RandevunHazır Resmi Sitesi', 'RandevunHazır Salon Paneli', 'Salon Randevu Programı',
              'Canlı Demoyu Hemen Deneyin', 'Aylık ₺2.000, Tüm Özellikler', 'Yıllık ₺15.000 Tek Ödeme',
              'Online Randevu ve Kasa', 'WhatsApp Hatırlatma Dahil', 'Kurulum Yok, Aynı Gün Başlayın',
              'Kuaför, Berber, Güzellik', 'Kurulum Desteği Dahil'],
        'd': ['Kuaför, berber ve güzellik salonları için online randevu, kasa, prim ve stok tek panelde.',
              'Kayıt olmadan canlı demoyu açın; rehber her bölümü ve avantajını adım adım anlatır.',
              'Aylık ₺2.000 ya da yıllık ₺15.000; tüm özellikler dahil, kurulum desteğiyle.',
              'Salon girişi, destek ve kurulum için bize WhatsApp\'tan ya da telefonla ulaşın.'],
    },
}

# ── Duyarlı görüntülü reklam (hazırda bekleyen kampanya) ─────────────────────
img = 'https://xn--randevunhazr-c5b.com/assets/reklam'  # görselleri Google indirir: ASCII adres
display_ad = {
    'Headline': 'Salon Randevu Programı', 'Headline 2': 'Müşteri 7/24 Randevu Alsın', 'Headline 3': 'Canlı Demoyu Deneyin',
    'Headline 4': 'Aylık ₺2.000, Tüm Özellikler', 'Headline 5': 'WhatsApp Hatırlatma Dahil',
    'Long headline': 'Kuaför, berber ve güzellik salonları için online randevu, kasa ve prim tek panelde',
    'Description': 'Müşterileriniz boş saati görüp 7/24 randevu alsın. Kayıt olmadan demoyu açın.',
    'Description 2': 'Boya formülü, seans paketi, adisyon ve stok aynı yerde. Kurulum yok.',
    'Description 3': 'WhatsApp hatırlatmasıyla gelmeyen müşteri azalır. Aylık ₺2.000.',
    'Description 4': 'Telefon, tablet ve bilgisayarda çalışır; aynı gün online randevuya geçin.',
    'Image ID': f'{img}/yatay-1200x628.png', 'Square image ID': f'{img}/kare-1200x1200.png',
    'Logo ID': f'{img}/logo-kare-512x512.png', 'Landscape logo ID': f'{img}/logo-yatay-800x200.png',
    'Business name': 'RandevunHazır', 'Accent color': '#15803d', 'Main color': '#134a41',
    'Allow flexible color': 'true', 'Ad format preference': 'All formats', 'Final URL': f'{SITE}/',
}


# ── Denetim ───────────────────────────────────────────────────────────────────
def check():
    errs = []
    for g, ad in ads.items():
        if not 5 <= len(ad['h']) <= 15: errs.append(f'{g}: başlık sayısı {len(ad["h"])}')
        if len(set(x.lower() for x in ad['h'])) != len(ad['h']): errs.append(f'{g}: tekrar eden başlık')
        errs += [f'{g}: başlık {len(x)} > 30: {x}' for x in ad['h'] if len(x) > 30]
        errs += [f'{g}: başlıkta ünlem: {x}' for x in ad['h'] if '!' in x]
        if not 2 <= len(ad['d']) <= 4: errs.append(f'{g}: açıklama sayısı')
        errs += [f'{g}: açıklama {len(x)} > 90: {x}' for x in ad['d'] if len(x) > 90]
    for g, v in groups.items():
        errs += [f'{g}: yol {p} > 15' for p in v['path'] if len(p) > 15]
    for k, v in display_ad.items():
        lim = 30 if k.startswith('Headline') else 90 if k.startswith(('Long', 'Description')) else 25 if k == 'Business name' else None
        if lim and len(v) > lim: errs.append(f'Görüntülü {k}: {len(v)} > {lim}: {v}')
    for g, kws in keywords.items():
        if g not in groups: errs.append(f'bilinmeyen grup {g}')
        seen = set()
        for kw, t in kws:
            if (kw, t) in seen: errs.append(f'{g}: tekrar {kw}')
            seen.add((kw, t))
            # Bir negatif, kendi grubundaki kelimeyi engellemesin
            for n in campaign_negatives + group_negatives.get(g, []):
                if n in kw.split() or (' ' in n and n in kw): errs.append(f'{g}: "{kw}" negatif "{n}" ile çakışıyor')
    if errs: raise SystemExit('Hatalar:\n  ' + '\n  '.join(errs))


# ── Yazma ─────────────────────────────────────────────────────────────────────
def fill(name, rows):
    wb = openpyxl.load_workbook(BLANK / name)
    ws = wb.active
    header_row = next(r for r in range(1, ws.max_row + 1) if ws.cell(r, 1).value == 'Row Type')
    headers = [c.value for c in ws[header_row]]
    start = header_row + 2  # başlığın altındaki açıklama satırını koru
    for i, row in enumerate(rows):
        unknown = set(row) - set(headers)
        if unknown: raise SystemExit(f'{name}: şablonda olmayan sütun {unknown}')
        for j, h in enumerate(headers, start=1):
            ws.cell(start + i, j, row.get(h))
    wb.save(ROOT / name)
    return len(rows)


def main():
    check()
    n = {}
    n['campaign'] = fill('campaign_template.xlsx', [{'Row Type': 'Campaign', 'Action': 'Add', **c} for c in campaigns])
    ag = [{'Row Type': 'Ad group', 'Action': 'Add', 'Ad group status': 'Enabled', 'Campaign': SEARCH, 'Ad group': g,
           'Ad group type': 'Standard', 'Ad rotation': 'Optimize', 'Default max. CPC': v['cpc']} for g, v in groups.items()]
    ag.append({'Row Type': 'Ad group', 'Action': 'Add', 'Ad group status': 'Enabled', 'Campaign': DISPLAY, 'Ad group': DISPLAY_GROUP,
               'Ad group type': 'Display', 'Ad rotation': 'Optimize', 'Default max. CPC': '1.50'})
    n['ad_group'] = fill('ad_group_template.xlsx', ag)
    n['keyword'] = fill('keyword_template.xlsx', [
        {'Row Type': 'Keyword', 'Action': 'Add', 'Keyword status': 'Enabled', 'Campaign': SEARCH, 'Ad group': g,
         'Keyword': kw, 'Type': t, 'Final URL': groups[g]['url']} for g, kws in keywords.items() for kw, t in kws])
    neg = [{'Row Type': 'Negative keyword', 'Action': 'Add', 'Keyword status': 'Enabled', 'Level': 'Campaign', 'Campaign': SEARCH,
            'Ad group': None, 'Negative keyword': kw, 'Type': 'Phrase match'} for kw in campaign_negatives]
    neg += [{'Row Type': 'Negative keyword', 'Action': 'Add', 'Keyword status': 'Enabled', 'Level': 'Ad group', 'Campaign': SEARCH,
             'Ad group': g, 'Negative keyword': kw, 'Type': 'Phrase match'} for g, kws in group_negatives.items() for kw in kws]
    n['negative'] = fill('ad_group_negative_keyword_template.xlsx', neg)
    rsa = []
    for g, ad in ads.items():
        row = {'Row Type': 'Ad', 'Action': 'Add', 'Ad status': 'Enabled', 'Campaign': SEARCH, 'Ad group': g, 'Ad type': 'Responsive search ad',
               'Path 1': groups[g]['path'][0], 'Path 2': groups[g]['path'][1], 'Final URL': groups[g]['url']}
        row.update({f'Headline {i}': h for i, h in enumerate(ad['h'], start=1)})
        row.update({f'Description {i}': d for i, d in enumerate(ad['d'], start=1)})
        row['Headline 1 position'] = '1'  # anahtar kelimeyle aynı başlık hep ilk sırada (alaka ve kalite puanı)
        rsa.append(row)
    n['rsa'] = fill('responsive_search_ad_template.xlsx', rsa)
    n['display'] = fill('responsive_display_ad_template.xlsx', [{'Row Type': 'Ad', 'Action': 'Add', 'Ad status': 'Enabled', 'Campaign': DISPLAY,
                                                                 'Ad group': DISPLAY_GROUP, 'Ad type': 'Responsive display ad', **display_ad}])
    print('Dolduruldu:', ', '.join(f'{k} {v} satır' for k, v in n.items()))


if __name__ == '__main__':
    main()
