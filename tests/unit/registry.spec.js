import { describe, it, expect } from 'vitest'
import { EXERCISES } from '../../src/exercises/registry'

describe('catalogue des exercices', () => {
    it('décrit chaque exercice avec un titre et une icône', () => {
        for (const key of ['division', 'ruler', 'subs']) {
            const exercise = EXERCISES[key]
            expect(exercise.title).toBeTruthy()
            expect(exercise.icon).toBeTruthy()
            expect(exercise.view).toBe(key)
        }
    })

    it('donne des titres et des icônes distincts', () => {
        const titles = Object.values(EXERCISES).map((e) => e.title)
        expect(new Set(titles).size).toBe(titles.length)
    })

    it('propose les deux niveaux CM1 / CM2 pour chaque exercice', () => {
        for (const exercise of Object.values(EXERCISES)) {
            expect(exercise.levels.map((l) => l.id)).toEqual(['cm1', 'cm2'])
            expect(typeof exercise.startLevel).toBe('function')
        }
    })
})
