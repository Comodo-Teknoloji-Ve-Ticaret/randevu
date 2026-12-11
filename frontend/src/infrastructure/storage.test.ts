import { describe, expect, it } from 'vitest'
import { demoContactUrl, pickStorage } from './storage'
import { liveDemoSeed } from './index'
import { buildSeed } from './seed'

const fake = () => ({ localStorage: { tag: 'local' } as unknown as Storage, sessionStorage: { tag: 'session' } as unknown as Storage })

describe('canlı demo', () => {
  it('veriyi sekmeye özel depoda tutar; gerçek panel kalıcı depoyu kullanır', () => {
    const w = fake()
    expect(pickStorage(true, w)).toBe(w.sessionStorage)
    expect(pickStorage(false, w)).toBe(w.localStorage)
  })

  it('örnek salonun lisansı 1 yıllık başlar; diğer salonlar ve normal mod değişmez', () => {
    const today = '2026-12-11'
    const seed = buildSeed(today, 600)
    const live = liveDemoSeed(seed, today, true)
    expect(live.tenants.find((t) => t.id === 't_lara')!.license).toEqual({ start: today, days: 365, billing: 'yearly' })
    for (const t of live.tenants.filter((x) => x.id !== 't_lara')) expect(t.license).toEqual(seed.tenants.find((x) => x.id === t.id)!.license)
    expect(liveDemoSeed(seed, today, false)).toBe(seed)
  })

  it('iletişim bağlantısı numara varsa WhatsApp mesajıyla oluşur', () => {
    expect(demoContactUrl('')).toBeUndefined()
    const url = demoContactUrl('905078505287')!
    expect(url.startsWith('https://wa.me/905078505287?text=')).toBe(true)
    expect(decodeURIComponent(url.split('text=')[1])).toMatch(/canlı demo/)
  })
})

describe('ölçüm', () => {
  it('GTM yüklüyse olayı dataLayer\'a ekler, yoksa hata vermez', async () => {
    const { track } = await import('./storage')
    const g = globalThis as unknown as { dataLayer?: unknown[] }
    delete g.dataLayer
    expect(() => track('whatsapp_click', 'demo-serit')).not.toThrow()
    g.dataLayer = []
    track('whatsapp_click', 'demo-serit')
    expect(g.dataLayer).toEqual([{ event: 'whatsapp_click', cta_location: 'demo-serit', page_path: '' }])
    delete g.dataLayer
  })
})
