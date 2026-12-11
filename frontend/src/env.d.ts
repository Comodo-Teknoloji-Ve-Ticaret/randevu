/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Tanımlıysa uygulama sunucuya bağlanır (ör. http://localhost:8080); yoksa tarayıcıda demo modunda çalışır. */
  readonly VITE_API_URL?: string
  /** "true" ise giriş ekranında demo hesapları ve "demo verisini sıfırla" gösterilir. */
  readonly VITE_DEMO?: string
  /** Paylaşılan linklerin (randevu, davet) alan adı, ör. https://randevunhazir.com.tr. Boşsa sitenin kendi adresi. */
  readonly VITE_PUBLIC_URL?: string
  /** "true" ise sitenin /demo/ adresindeki canlı demo: giriş sormadan örnek salon açılır, veri sekmeye özeldir. */
  readonly VITE_LIVE_DEMO?: string
  /** Canlı demodaki "Bilgi al" düğmesinin WhatsApp numarası (ülke koduyla, ör. 905xxxxxxxxx). */
  readonly VITE_CONTACT_WA?: string
}
