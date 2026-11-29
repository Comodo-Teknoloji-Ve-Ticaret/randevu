import { describe, expect, it } from 'vitest'
import { billingOf, licenseFee, monthlyValue, PLAN } from './plan'

describe('Tam Paket: aylık ya da yıllık lisans', () => {
  it('aylık ₺2.000, yıllık (365 gün) ₺15.000 (kuruş)', () => {
    expect(PLAN).toEqual({ name: 'Tam Paket', monthly: 200000, yearly: 1500000 })
  })
  it('aylık lisans tutarı ay sayısına göre', () => {
    expect(licenseFee(30)).toBe(200000)
    expect(licenseFee(90)).toBe(600000)
    expect(licenseFee(180)).toBe(1200000)
    expect(licenseFee(365)).toBe(2400000) // aylık ödemeyle 1 yıl
    expect(licenseFee(14)).toBe(0) // deneme
  })
  it('yıllık lisans tutarı yıl sayısına göre', () => {
    expect(licenseFee(365, 'yearly')).toBe(1500000)
    expect(licenseFee(730, 'yearly')).toBe(3000000)
  })
  it('gelir hesabında yıllık lisans aylık ortalamayla sayılır', () => {
    expect(monthlyValue('monthly')).toBe(200000)
    expect(monthlyValue('yearly')).toBe(125000)
  })
  it('lisans tipi yazılmamışsa aylıktır (eski kayıtlar)', () => {
    expect(billingOf({ start: '2026-01-01', days: 30 })).toBe('monthly')
    expect(billingOf({ start: '2026-01-01', days: 365, billing: 'yearly' })).toBe('yearly')
  })
})
