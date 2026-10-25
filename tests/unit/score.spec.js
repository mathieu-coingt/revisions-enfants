import { describe, it, expect } from 'vitest'
import { POINTS_BY_LEVEL, pointsForLevel, pointsGain } from '../../src/lib/score'

describe('barème des points', () => {
    it('attribue 10 points au CM1 et 15 points au CM2', () => {
        expect(pointsForLevel('cm1')).toBe(10)
        expect(pointsForLevel('cm2')).toBe(15)
    })

    it('attribue 5 points au mode personnalisé', () => {
        expect(pointsForLevel('perso')).toBe(5)
    })

    it('retombe sur le mode personnalisé pour un niveau inconnu', () => {
        expect(pointsForLevel('inconnu')).toBe(5)
        expect(pointsForLevel(undefined)).toBe(5)
    })

    it('expose le barème', () => {
        expect(POINTS_BY_LEVEL).toEqual({ cm1: 10, cm2: 15, perso: 5 })
    })

    it('annonce le gain de points', () => {
        expect(pointsGain(15)).toBe('⭐ +15 points !')
    })
})
