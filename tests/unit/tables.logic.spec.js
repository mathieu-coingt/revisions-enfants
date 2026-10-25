import { describe, it, expect } from 'vitest'
import {
    AUTO_ADVANCE_MS,
    BAD,
    GOAL,
    GOOD,
    LEVELS,
    SELECTABLE_TABLES,
    TABLES,
    durationFor,
    formatTime,
    hasError,
    isFirstTry,
    pickQuestion,
    pointsFor,
    rowStatus,
    scoreAfter,
    summarize,
} from '../../src/exercises/tables/logic'

describe('tables — choix des tables', () => {
    it('propose les tables de 2 à 10', () => {
        expect(TABLES).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10])
    })

    it('tire une table et un multiplicateur cohérents (toutes les tables)', () => {
        for (let i = 0; i < 50; i++) {
            const q = pickQuestion({ mode: 'all', table: null })
            expect(TABLES).toContain(q.a)
            expect(q.b).toBeGreaterThanOrEqual(2)
            expect(q.b).toBeLessThanOrEqual(10)
            expect(q.product).toBe(q.a * q.b)
        }
    })

    it('respecte la table choisie (une seule table)', () => {
        for (let i = 0; i < 50; i++) {
            const q = pickQuestion({ mode: 'one', table: 7 })
            expect(q.a).toBe(7)
            expect(q.b).toBeGreaterThanOrEqual(2)
            expect(q.b).toBeLessThanOrEqual(10)
            expect(q.product).toBe(7 * q.b)
        }
    })

    it('propose la table classique N × 2 … N × 10', () => {
        // Le multiplicateur va de 2 à 10 quelle que soit la table : le ×1
        // n'est jamais proposé (trop trivial).
        const seen = new Set()
        for (let i = 0; i < 400; i++) {
            const q = pickQuestion({ mode: 'one', table: 2 })
            expect(q.b).toBeGreaterThanOrEqual(2)
            expect(q.b).toBeLessThanOrEqual(10)
            seen.add(q.b)
        }
        expect(seen.size).toBeGreaterThan(2)
    })

    it('ne propose jamais le ×1', () => {
        for (let i = 0; i < 500; i++) {
            expect(pickQuestion({ mode: 'all', table: null }).b).not.toBe(1)
            expect(pickQuestion({ mode: 'one', table: 10 }).b).not.toBe(1)
        }
    })

    it('tire la table dans 2..10 en mode « toutes les tables » (la 10 y est)', () => {
        const seen = new Set()
        for (let i = 0; i < 2000; i++) {
            seen.add(pickQuestion({ mode: 'all', table: null }).a)
        }
        expect(seen.has(10)).toBe(true)
        expect(Math.min(...seen)).toBeGreaterThanOrEqual(2)
        expect(Math.max(...seen)).toBeLessThanOrEqual(10)
    })

    it('ne propose pas la table de 10 dans le choix d’une seule table', () => {
        expect(SELECTABLE_TABLES).toEqual([2, 3, 4, 5, 6, 7, 8, 9])
        expect(SELECTABLE_TABLES).not.toContain(10)
    })

    it('ne propose jamais la même multiplication deux fois de suite', () => {
        let previous = null
        for (let i = 0; i < 300; i++) {
            const q = pickQuestion({ mode: 'all', table: null }, previous)
            if (previous) expect(q.key).not.toBe(previous.key)
            previous = q
        }
    })

    it('ne propose jamais deux fois de suite la même multiplication d’une table', () => {
        let previous = null
        for (let i = 0; i < 300; i++) {
            const q = pickQuestion({ mode: 'one', table: 2 }, previous)
            if (previous) expect(q.key).not.toBe(previous.key)
            previous = q
        }
    })
})

describe('tables — barème de la partie', () => {
    it('gagne 10 points par bonne réponse', () => {
        expect(GOOD).toBe(10)
        expect(scoreAfter(0, true)).toBe(10)
        expect(scoreAfter(90, true)).toBe(100)
    })

    it('perd 5 points par mauvaise réponse', () => {
        expect(BAD).toBe(-5)
        expect(scoreAfter(20, false)).toBe(15)
    })

    it('ne descend jamais sous 0', () => {
        expect(scoreAfter(3, false)).toBe(0)
        expect(scoreAfter(0, false)).toBe(0)
    })

    it('vise 100 points', () => {
        expect(GOAL).toBe(100)
    })
})

describe('tables — niveaux', () => {
    it('associe une durée et un barème à chaque niveau', () => {
        expect(durationFor('facile')).toBe(120)
        expect(durationFor('moyen')).toBe(90)
        expect(durationFor('difficile')).toBe(60)
        expect(pointsFor('facile')).toBe(10)
        expect(pointsFor('moyen')).toBe(15)
        expect(pointsFor('difficile')).toBe(20)
    })

    it('retombe sur le niveau facile pour un niveau inconnu', () => {
        expect(durationFor('inconnu')).toBe(LEVELS.facile.duration)
        expect(pointsFor('inconnu')).toBe(LEVELS.facile.points)
    })
})

describe('tables — helpers', () => {
    it('formate le chrono', () => {
        expect(formatTime(120)).toBe('2:00')
        expect(formatTime(65)).toBe('1:05')
        expect(formatTime(5)).toBe('0:05')
        expect(formatTime(0)).toBe('0:00')
        expect(formatTime(-3)).toBe('0:00')
    })

    it('compte les résultats de la partie', () => {
        const results = [
            // Réussie du premier coup.
            { attempts: [{ value: 24, status: 'correct' }] },
            // Réussie après deux erreurs.
            { attempts: [{ value: 25, status: 'wrong' }, { value: 26, status: 'wrong' }, { value: 24, status: 'correct' }] },
            // Passée après une erreur.
            { attempts: [{ value: 25, status: 'wrong' }, { value: null, status: 'skipped' }] },
            // Passée sans réponse.
            { attempts: [{ value: null, status: 'skipped' }] },
        ]
        const stats = summarize(results, 100)
        expect(stats.total).toBe(4)
        expect(stats.correct).toBe(2)
        expect(stats.firstTry).toBe(1)
        expect(stats.skipped).toBe(2)
        expect(stats.errors).toBe(3)
        expect(stats.success).toBe(true)
    })

    it('échoue si l’objectif n’est pas atteint', () => {
        expect(summarize([{ attempts: [{ value: 24, status: 'correct' }] }], 90).success).toBe(false)
    })

    it('détermine le statut final d’une ligne (dernière saisie)', () => {
        expect(rowStatus({ attempts: [{ value: 24, status: 'correct' }] })).toBe('correct')
        expect(rowStatus({ attempts: [{ value: 25, status: 'wrong' }, { value: 24, status: 'correct' }] })).toBe('correct')
        expect(rowStatus({ attempts: [{ value: 25, status: 'wrong' }, { value: null, status: 'skipped' }] })).toBe('skipped')
    })

    it('détecte les erreurs et les réussites du premier coup', () => {
        const firstTry = { attempts: [{ value: 24, status: 'correct' }] }
        const withError = { attempts: [{ value: 25, status: 'wrong' }, { value: 24, status: 'correct' }] }
        expect(hasError(firstTry)).toBe(false)
        expect(hasError(withError)).toBe(true)
        expect(isFirstTry(firstTry)).toBe(true)
        expect(isFirstTry(withError)).toBe(false)
    })

    it('passe à la multiplication suivante après une bonne réponse', () => {
        expect(AUTO_ADVANCE_MS).toBe(1000)
    })
})
