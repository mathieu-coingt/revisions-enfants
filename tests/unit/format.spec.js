import { describe, it, expect } from 'vitest'
import { formatNum } from '../../src/lib/format'

/** Espace fine insécable utilisée comme séparateur de milliers. */
const NBSP = '\u202f'

describe('formatNum (formatage français)', () => {
    it('ne met pas de séparateur sous 1000', () => {
        expect(formatNum(0)).toBe('0')
        expect(formatNum(999)).toBe('999')
    })

    it('insère une espace fine insécable comme séparateur de milliers', () => {
        expect(formatNum(1000)).toBe(`1${NBSP}000`)
        expect(formatNum(1234)).toBe(`1${NBSP}234`)
        expect(formatNum(1234567)).toBe(`1${NBSP}234${NBSP}567`)
    })

    it('utilise la virgule décimale', () => {
        expect(formatNum(9.5, 1)).toBe('9,5')
        expect(formatNum(1234.5, 1)).toBe(`1${NBSP}234,5`)
        expect(formatNum(2, 0)).toBe('2')
    })

    it('arrondit à la précision demandée', () => {
        expect(formatNum(1 / 3, 2)).toBe('0,33')
    })
})
