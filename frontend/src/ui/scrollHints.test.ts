import { describe, expect, it } from 'vitest'
import { moreSide } from './scrollHints'

describe('kaydırmalı şerit işareti', () => {
  it('sığıyorsa işaret yok', () => {
    expect(moreSide(0, 300, 300)).toBe('')
    expect(moreSide(0, 301, 300)).toBe('') // 1-2px yuvarlama farkı sayılmaz
  })
  it('başta: sağda devamı var', () => expect(moreSide(0, 600, 300)).toBe('right'))
  it('ortada: iki yanda devamı var', () => expect(moreSide(120, 600, 300)).toBe('both'))
  it('sonda: solda devamı var', () => {
    expect(moreSide(300, 600, 300)).toBe('left')
    expect(moreSide(299, 600, 300)).toBe('left')
  })
})
