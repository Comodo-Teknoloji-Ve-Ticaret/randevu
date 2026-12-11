import { formatTRY } from '../../domain/money'
import { PLAN } from '../../domain/plan'
import type { Role } from '../../domain/types'
import { appStorage } from '../../infrastructure/storage'

export interface TourStep {
  id: string
  title: string
  text: string
  /** Vurgulanacak öğenin seçicisi; yoksa adım ekranın ortasında gösterilir. */
  target?: string
  /** Bu bölümün salona kazandırdığı (kısa, "Avantaj" satırı olarak gösterilir). */
  benefit?: string
  /** Madde madde gösterilen avantaj özeti (karşılama adımı). */
  points?: string[]
  /** Kartta öne çıkan bağlantı düğmesi (canlı demonun son adımı: WhatsApp). */
  cta?: { label: string; href: string }
}

export interface TourInput {
  role: Role
  name: string
  /** Kullanıcının menüde gördüğü sayfalar (sırasıyla). */
  nav: string[]
  /** Telefondaki alt menüde doğrudan duran sayfalar. */
  mobileNav: string[]
  hasBranches: boolean
  mobile: boolean
  /** Sitedeki canlı demo (/demo/): örnek salon tanıtılır, sonda iletişim çağrısı yapılır. */
  live?: boolean
  /** Canlı demonun son adımındaki WhatsApp bağlantısı. */
  contactUrl?: string
}

const BENEFITS: Record<string, string> = {
  '/takvim': 'Çakışan randevu ve karışan defter yok; her personelin günü tek bakışta.',
  '/musteriler': 'Müşteriyi tanıyarak karşılarsınız: son işlemi, boya formülü ve borcu hazır.',
  '/kasa': 'Gün sonu hesabı kendiliğinden çıkar; nakit, kart ve veresiye ayrı ayrı görünür.',
  '/hizmetler': 'Fiyatı tek yerden değiştirirsiniz; online randevu sayfanız anında güncellenir.',
  '/personel': 'Primler elle hesaplanmaz; kimin ne kadar iş yaptığı net görünür.',
  '/stok': 'Ürün bitmeden haberiniz olur; satış ve salon içi kullanım kayıt altında.',
  '/paketler': 'Peşin satılan seanslar unutulmaz, kalan seans tartışması çıkmaz.',
  '/mesajlar': 'Hatırlatmaları tek tek yazmazsınız; randevusunu unutan müşteri azalır.',
  '/raporlar': 'Hangi hizmetin, personelin ve günün kazandırdığını görür, kararı veriye göre verirsiniz.',
  '/primlerim': 'Hak ettiğiniz prim her an şeffaf; ay sonu hesap sorusu kalmaz.',
  '/ayarlar': 'Bağlantınızı Instagram, Google ve WhatsApp\'a koyun; randevular siz uyurken de gelsin.',
}

const POINTS = [
  'Müşterileriniz 7/24 online randevu alır; telefon trafiği azalır.',
  'WhatsApp hatırlatmasıyla randevusunu unutan müşteri azalır.',
  'Takvim, müşteri, kasa, prim, stok ve paketler tek panelde.',
  'Telefon, tablet ve bilgisayarda çalışır; kurulum gerekmez.',
]

const PAGES: Record<string, { title: string; text: string }> = {
  '/takvim': {
    title: 'Randevu takvimi',
    text: 'Günlük ve haftalık takviminiz. "Randevu" düğmesiyle ya da boş bir saate tıklayarak randevu ekleyin; randevuyu sürükleyerek taşıyın, alt kenarından çekerek süresini uzatın. Online gelen ve onay bekleyen randevuların sayısı menüde görünür.',
  },
  '/musteriler': {
    title: 'Müşteriler',
    text: 'Her müşterinin geçmiş randevuları, notları, harcaması, borcu ve boya formülleri tek kartta. Aradığınız müşteriyi adından ya da telefonundan bulun.',
  },
  '/kasa': {
    title: 'Kasa',
    text: 'Ödemeleri alın, açık hesapları ve borç tahsilatlarını takip edin, giderleri girin. Gün sonunda kasayı kapatarak günü kayda geçirin.',
  },
  '/hizmetler': {
    title: 'Hizmetler',
    text: 'Hizmetlerinizi, sürelerini ve fiyatlarını düzenleyin. Hangi hizmetlerin online randevuda görüneceğini buradan seçersiniz.',
  },
  '/personel': {
    title: 'Personel',
    text: 'Çalışanlarınız, çalışma saatleri, yapabildikleri hizmetler ve prim oranları. Performanslarını da buradan izlersiniz.',
  },
  '/stok': {
    title: 'Stok',
    text: 'Satış ve salon içi kullanım ürünleriniz. Kritik seviyenin altına düşen ürünler menüde sayıyla uyarır.',
  },
  '/paketler': {
    title: 'Paketler',
    text: 'Seans paketleri tanımlayıp satın (ör. 5+1 fön). Müşterinin kalan seansları kendiliğinden takip edilir.',
  },
  '/mesajlar': {
    title: 'Mesajlar',
    text: 'Yarınki randevular için müşterilere tek dokunuşla WhatsApp hatırlatması gönderin. Mesaj şablonlarınızı da buradan düzenlersiniz.',
  },
  '/raporlar': {
    title: 'Raporlar',
    text: 'Ciro, doluluk, en çok satan hizmetler ve personel primleri. Tarih aralığını değiştirerek dönemleri karşılaştırın.',
  },
  '/primlerim': {
    title: 'Primlerim',
    text: 'Yaptığınız işler ve hak ettiğiniz primler burada.',
  },
  '/ayarlar': {
    title: 'Ayarlar',
    text: 'Salon bilgileri, şubeler, çalışma saatleri, online randevu bağlantınız (karekoduyla birlikte) ve kullanıcılarınızın yetkileri.',
  },
  '/platform': {
    title: 'İşletmeler',
    text: 'Tüm salonlar, lisans durumları ve aylık gelir. "Yeni işletme" ile salon açın, "Davet" ile salon sahibine kurulum bağlantısı gönderin, "Uzat" ile lisansı uzatın. "Comodo yöneticileri" ekip arkadaşlarınızın hesaplarıdır.',
  },
}

export function buildTourSteps({ role, name, nav, mobileNav, hasBranches, mobile, live = false, contactUrl }: TourInput): TourStep[] {
  const first = name.split(' ')[0]
  const salon = role !== 'platform'
  const steps: TourStep[] = [live ? {
    id: 'welcome',
    title: 'RandevunHazır canlı demosuna hoş geldiniz!',
    text: 'Bu, örnek verilerle dolu gerçek bir salon paneli. Her şeye dokunabilirsiniz; yaptığınız değişiklikler yalnız bu sekmede kalır. Kısa rehberde bölümleri ve salonunuza ne kazandırdıklarını gösterelim.',
    points: POINTS,
  } : {
    id: 'welcome',
    title: `Hoş geldiniz, ${first}!`,
    text: 'RandevunHazır\'da nereden ne yapılacağını kısaca gösterelim. "İleri" ile ilerleyin; istediğiniz an "Atla" diyebilirsiniz. Bu tanıtımı sonra kullanıcı menünüzden yeniden açabilirsiniz.',
    ...(salon ? { points: POINTS } : {}),
  }]
  for (const path of nav) {
    const page = PAGES[path]
    if (!page) continue
    const benefit = salon ? BENEFITS[path] : undefined
    const extra = benefit ? { benefit } : {}
    if (!mobile) { steps.push({ id: path, ...page, ...extra, target: `.sidebar [data-tour="${path}"]` }); continue }
    const direct = mobileNav.includes(path)
    const text = path === '/takvim'
      ? 'Günlük takviminiz; üstteki şeritten personel seçin. Randevu eklemek için + düğmesine ya da boş bir saate dokunun; randevuyu açmak için üzerine dokunun. Taşımak için randevuya basılı tutup sürükleyin.'
      : page.text
    steps.push({
      id: path,
      title: page.title,
      text: direct ? text : `${text} Telefonda bu sayfa alttaki "Daha fazla" menüsünde.`,
      ...extra,
      target: `.bottom-nav [data-tour="${direct ? path : '/daha'}"]`,
    })
  }
  if (hasBranches) steps.push({
    id: 'branch',
    title: 'Şube seçimi',
    text: 'Birden fazla şubeniz varsa çalıştığınız şubeyi buradan seçin; takvim ve kasa seçili şubeye göre gösterilir.',
    target: '.topbar .branch-btn',
  })
  steps.push({
    id: 'account',
    title: 'Hesabınız',
    text: 'Görünüm (Ferah / Gece), şifre değiştirme ve çıkış burada. Bu tanıtımı da buradan yeniden başlatabilirsiniz.',
    target: mobile ? '.topbar-user .user-btn' : '.sidebar .user-btn',
  })
  if (live) {
    steps.push({
      id: 'done',
      title: 'Kendi salonunuz için hazır mısınız?',
      text: `Gördüğünüz her şey kendi salonunuzla kurulur: hizmetleriniz, personeliniz ve online randevu bağlantınız. Tüm özellikler dahil aylık ${formatTRY(PLAN.monthly)} ya da yıllık ${formatTRY(PLAN.yearly)}. Demoyu gezmeye devam edebilir ya da bize yazabilirsiniz.`,
      ...(contactUrl ? { cta: { label: 'WhatsApp\'tan bilgi al', href: contactUrl } } : {}),
    })
    return steps
  }
  steps.push({
    id: 'done',
    title: 'Hazırsınız!',
    text: role === 'owner'
      ? 'İyi bir başlangıç: Ayarlar\'dan online randevu bağlantınızı alıp müşterilerinizle paylaşın; randevular doğrudan takviminize düşsün.'
      : role === 'platform'
        ? 'İlk salonu "Yeni işletme" ile açıp sahibine davet bağlantısını gönderebilirsiniz.'
        : 'İyi çalışmalar! Takıldığınız bir yer olursa bu tanıtımı kullanıcı menüsünden yeniden açabilirsiniz.',
  })
  return steps
}

const DONE_PREFIX = 'rh:tour:'
/** Bu anahtar varsa tur kendiliğinden açılmaz (otomatik testler, kiosk ekranları); menüden yine açılır. */
const OFF_KEY = 'rh:tour-off'

export function tourSeen(userId: string): boolean {
  try { return localStorage.getItem(OFF_KEY) === '1' || appStorage.getItem(DONE_PREFIX + userId) === 'done' } catch { return true }
}
export function markSeen(userId: string) {
  try { appStorage.setItem(DONE_PREFIX + userId, 'done') } catch { /* tarayıcı depolaması kapalıysa tur yalnız bu oturumda kapanır */ }
}
