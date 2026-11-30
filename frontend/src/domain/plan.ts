import type { Billing, License } from './types'

/** Tek paket, tüm özellikler dahil. Lisans aylık ya da yıllık (365 gün) alınır; tutarlar kuruş. */
export const PLAN = { name: 'Tam Paket', monthly: 200000, yearly: 1500000 } as const

export const BILLING_LABEL: Record<Billing, string> = { monthly: 'Aylık', yearly: 'Yıllık' }

/** Lisans tipi yazılmamış eski kayıtlar aylıktır. */
export const billingOf = (l: License): Billing => l.billing ?? 'monthly'

/** Yeni işletmeye verilen ücretsiz deneme süresi (gün). Instagram/WhatsApp tekliflerindeki "30 gün ücretsiz" ile aynı olmalı. */
export const TRIAL_DAYS = 30

/** Lisans tutarı. Aylık: gün → ay (365 gün = 12 ay). Yıllık: yıl başına ₺15.000. Ücretsiz deneme tutar hesabına girmez (bkz. TRIAL_DAYS). */
export const licenseFee = (days: number, billing: Billing = 'monthly') =>
  billing === 'yearly' ? Math.max(1, Math.round(days / 365)) * PLAN.yearly : Math.round((days * 12) / 365) * PLAN.monthly

/** Gelir hesabı için aylık karşılık: yıllık lisans 12'ye bölünür. */
export const monthlyValue = (billing: Billing) => (billing === 'yearly' ? Math.round(PLAN.yearly / 12) : PLAN.monthly)

/** 12 ay aylık ödemeye göre yıllık lisansın kazancı. */
export const yearlySaving = PLAN.monthly * 12 - PLAN.yearly
