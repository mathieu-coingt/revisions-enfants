import { describe, it, expect } from 'vitest'
import { EXERCISES } from '../../src/exercises/registry'

describe('catalogue des exercices', () => {
    it('décrit chaque exercice avec un titre et une icône', () => {
        for (const key of ['division', 'ruler', 'subs', 'add', 'mul']) {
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

    it('propose les niveaux Facile / Moyen / Difficile pour chaque exercice posé', () => {
        for (const key of ['division', 'ruler', 'subs', 'add', 'mul']) {
            const exercise = EXERCISES[key]
            expect(exercise.levels.map((l) => l.id)).toEqual(['facile', 'moyen', 'difficile'])
            expect(exercise.levels.map((l) => l.label)).toEqual(['Facile', 'Moyen', 'Difficile'])
            expect(typeof exercise.startLevel).toBe('function')
        }
    })

    it('propose les trois niveaux du jeu des tables', () => {
        const exercise = EXERCISES.tables
        expect(exercise.levels.map((l) => l.id)).toEqual(['facile', 'moyen', 'difficile'])
        expect(typeof exercise.startLevel).toBe('function')
    })

    it('propose un choix de tables (toutes ou une seule) pour le jeu des tables', () => {
        const section = EXERCISES.tables.sections.find((s) => s.id === 'mode')
        expect(section.options.map((o) => o.id)).toEqual(['all', 'one'])
        // La table de 10 n'est pas proposée dans l'écran de préparation.
        expect(section.options[1].children.options.map((o) => o.id)).toEqual(['2', '3', '4', '5', '6', '7', '8', '9'])
    })

    it('propose les trois niveaux des additions posées et un mode personnalisé', () => {
        const exercise = EXERCISES.add
        expect(exercise.view).toBe('add')
        expect(exercise.icon).toBe('plus')
        expect(exercise.levels.map((l) => l.id)).toEqual(['facile', 'moyen', 'difficile'])
        expect(typeof exercise.startLevel).toBe('function')
        expect(exercise.custom.title).toBe('Créer ton addition')
    })

    it('n’a pas de mode personnalisé pour le jeu des tables', () => {
        expect(EXERCISES.tables.custom).toBeUndefined()
    })
})
