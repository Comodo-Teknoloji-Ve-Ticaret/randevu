import type { Billing, License } from './types'

/** Tek paket, tüm özellikler dahil. Lisans aylık ya da yıllık (365 gün) alınır; tutarlar kuruş. */
export const PLAN = { name: 'Tam Paket', monthly: 200000, yearly: 1500000 } as const

export const BILLING_LABEL: Record<Billing, string> = { monthly: 'Aylık', yearly: 'Yıllık' }

/** Lisans tipi yazılmamış eski kayıtlar aylıktır. */
export const billingOf = (l: License): Billing => l.billing ?? 'monthly'

/** Lisans tutarı. Aylık: gün → ay (365 gün = 12 ay), 14 günlük deneme ücretsiz. Yıllık: yıl başına ₺15.000. */
export const licenseFee = (days: number, billing: Billing = 'monthly') =>
  billing === 'yearly' ? Math.max(1, Math.round(days / 365)) * PLAN.yearly : Math.round((days * 12) / 365) * PLAN.monthly

/** Gelir hesabı için aylık karşılık: yıllık lisans 12'ye bölünür. */
export const monthlyValue = (billing: Billing) => (billing === 'yearly' ? Math.round(PLAN.yearly / 12) : PLAN.monthly)

/** 12 ay aylık ödemeye göre yıllık lisansın kazancı. */
export const yearlySaving = PLAN.monthly * 12 - PLAN.yearly
