import { describe, it, expect } from 'vitest'
import { matchesScaled, parseDecimal, parseInteger, stripSpaces } from '../../src/lib/number'

describe('lecture stricte des nombres', () => {
    it('retire tous les espaces, y compris l’espace fine insécable', () => {
        expect(stripSpaces(' 1 234 567 ')).toBe('1234567')
    })

    it('lit un entier avec séparateur de milliers', () => {
        expect(parseInteger('5 321')).toBe(5321)
        expect(parseInteger('5 321')).toBe(5321)
    })

    it('refuse un entier tronqué en silence par parseInt', () => {
        for (const raw of ['12,5', '12abc', '-3', '', '1e3']) expect(parseInteger(raw)).toBeNaN()
    })

    it('lit un décimal à virgule ou à point', () => {
        expect(parseDecimal('12,5')).toBe(12.5)
        expect(parseDecimal('1 000,25')).toBe(1000.25)
        expect(parseDecimal('3.75')).toBe(3.75)
    })

    it('refuse un décimal mal formé', () => {
        for (const raw of ['12abc', '-5', '1,2,3', ',5', '12,', '']) expect(parseDecimal(raw)).toBeNaN()
    })

    it('compare sans arrondir, en tolérant les erreurs de flottants', () => {
        expect(matchesScaled(12.5, 10, 125)).toBe(true)
        expect(matchesScaled(12.3, 10, 123)).toBe(true) // 12.3 × 10 = 123.00000000000001
        expect(matchesScaled(12.46, 10, 125)).toBe(false)
        expect(matchesScaled(12.54, 10, 125)).toBe(false)
    })
})
