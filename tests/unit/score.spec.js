import { describe, it, expect } from 'vitest'
import { POINTS_BY_EXERCISE, POINTS_BY_LEVEL, pointsForLevel, pointsGain } from '../../src/lib/score'

describe('barème des points', () => {
    it('n’a plus de niveaux CM1 / CM2', () => {
        expect(POINTS_BY_LEVEL).not.toHaveProperty('cm1')
        expect(POINTS_BY_LEVEL).not.toHaveProperty('cm2')
    })

    it('attribue 5 points au mode personnalisé', () => {
        expect(pointsForLevel('perso')).toBe(5)
    })

    it('attribue 10 points au mode personnalisé des tables (Facile) et 20 au Difficile', () => {
        expect(pointsForLevel('facile')).toBe(10)
        expect(pointsForLevel('moyen')).toBe(15)
        expect(pointsForLevel('difficile')).toBe(20)
    })

    it('retombe sur le mode personnalisé pour un niveau inconnu', () => {
        expect(pointsForLevel('inconnu')).toBe(5)
        expect(pointsForLevel(undefined)).toBe(5)
    })

    it('expose le barème', () => {
        expect(POINTS_BY_LEVEL).toEqual({
            perso: 5,
            facile: 10,
            moyen: 15,
            difficile: 20,
        })
    })

    it('applique le barème propre aux additions posées (5 / 10 / 15)', () => {
        expect(pointsForLevel('facile', 'add')).toBe(5)
        expect(pointsForLevel('moyen', 'add')).toBe(10)
        expect(pointsForLevel('difficile', 'add')).toBe(15)
        expect(pointsForLevel('perso', 'add')).toBe(5)
        expect(POINTS_BY_EXERCISE.add).toEqual({ facile: 5, moyen: 10, difficile: 15 })
    })

    it.each([
        ['subs', [5, 10, 15]],
        ['ruler', [5, 10, 15]],
        ['division', [10, 15, 20]],
        ['mul', [10, 15, 20]],
    ])('applique le barème propre à l’exercice %s', (exercise, [easy, medium, hard]) => {
        expect(pointsForLevel('facile', exercise)).toBe(easy)
        expect(pointsForLevel('moyen', exercise)).toBe(medium)
        expect(pointsForLevel('difficile', exercise)).toBe(hard)
        expect(pointsForLevel('perso', exercise)).toBe(5)
    })

    it('garde le barème des tables quand l’exercice n’a pas de barème propre', () => {
        expect(pointsForLevel('facile', 'tables')).toBe(10)
        expect(pointsForLevel('difficile', 'tables')).toBe(20)
    })

    it('annonce le gain de points', () => {
        expect(pointsGain(15)).toBe('+15 points !')
    })
})
