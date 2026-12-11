/**
 * Canlı demo (VITE_LIVE_DEMO=true): sitenin /demo/ adresindeki, sunucusuz çalışan örnek salon paneli.
 * Ziyaretçiye giriş sormadan "Studio Lara" sahibi olarak açılır; her ziyaretçinin verisi yalnız kendi tarayıcısındadır.
 */
export const liveDemo = import.meta.env.VITE_LIVE_DEMO === 'true'

/** Canlı demoda salonla iletişim (WhatsApp numarası, ülke koduyla: 905…); boşsa düğme gösterilmez. */
export const contactWhatsApp = (import.meta.env.VITE_CONTACT_WA ?? '').replace(/\D/g, '')
/** Sitenin ölçüm katmanına (Google Etiket Yöneticisi) olay bildirir; GTM yoksa sessizce yok sayılır. */
export function track(event: string, location: string) {
  const w = globalThis as unknown as { dataLayer?: unknown[]; location?: { pathname: string } }
  if (!Array.isArray(w.dataLayer)) return
  w.dataLayer.push({ event, cta_location: location, page_path: w.location?.pathname ?? '' })
}

export const DEMO_CONTACT_TEXT = 'Merhaba, RandevunHazır canlı demosunu inceledim; salonum için bilgi almak istiyorum.'
export const demoContactUrl = (wa = contactWhatsApp): string | undefined =>
  wa ? `https://wa.me/${wa}?text=${encodeURIComponent(DEMO_CONTACT_TEXT)}` : undefined

/**
 * Uygulama verisinin (oturum, salon verisi, tanıtım durumu) tutulduğu yer.
 * Canlı demo sekmeye özel depoyu (sessionStorage) kullanır: /demo/ ile gerçek panel (/panel/) aynı alan adında olduğundan
 * localStorage'ı paylaşsalardı demoya giren biri aynı tarayıcıdaki gerçek oturumu bozardı. Ayrıca her yeni sekme
 * temiz bir demoyla ve tanıtım rehberiyle açılır.
 */
export function pickStorage(live: boolean, win: { localStorage: Storage; sessionStorage: Storage }): Storage {
  return live ? win.sessionStorage : win.localStorage
}

const target = () => pickStorage(liveDemo, globalThis as unknown as { localStorage: Storage; sessionStorage: Storage })
/** Erişim ilk kullanımda yapılır (testlerde ve özel pencerede depo olmayabilir; çağıran try/catch ile korur). */
export const appStorage: Storage = {
  getItem: (k) => target().getItem(k),
  setItem: (k, v) => target().setItem(k, v),
  removeItem: (k) => target().removeItem(k),
  clear: () => target().clear(),
  key: (i) => target().key(i),
  get length() { return target().length },
}
