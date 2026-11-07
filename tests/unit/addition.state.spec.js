import { describe, it, expect, beforeEach } from 'vitest'
import * as addition from '../../src/exercises/addition/state'
import { buildColumns, carriesCount } from '../../src/exercises/addition/logic'
import { validateCustom, parseCustom } from '../../src/exercises/addition/custom'
import { confettiState } from '../../src/lib/confetti'
import { appState } from '../../src/stores/app'

const S = addition.state

/** Résout l'addition courante (bonnes réponses partout). */
const solve = () => {
    for (let guard = 0; guard < 30 && !S.done; guard++) {
        const column = S.cols[S.j]
        if (S.ph === 'c') {
            addition.choice(column.carry === 1)
        } else {
            addition.keyIn(String(column.r))
            addition.check()
        }
    }
}

beforeEach(() => {
    appState.score = 0
    addition.startCustom({ a: 4587, b: 2736 })
})

describe('addition — niveaux', () => {
    it.each([
        ['facile', 99, 0],
        ['moyen', 9999, 1],
        ['difficile', 99000, 2],
    ])('tire des additions du niveau %s', (level, max, carries) => {
        for (let i = 0; i < 200; i++) {
            const { a, b } = addition.drawAddition(level)
            expect(a + b).toBeLessThanOrEqual(max)
            expect(carriesCount(buildColumns(a, b))).toBeGreaterThanOrEqual(carries)
        }
    })

    it('facile : nombres à 2 chiffres', () => {
        for (let i = 0; i < 200; i++) {
            const { a, b } = addition.drawAddition('facile')
            expect(String(a)).toHaveLength(2)
            expect(String(b)).toHaveLength(2)
        }
    })

    it('moyen : un nombre en milliers, l’autre au moins en centaines', () => {
        for (let i = 0; i < 200; i++) {
            const { a, b } = addition.drawAddition('moyen')
            expect(String(a)).toHaveLength(4)
            expect(b).toBeGreaterThanOrEqual(100)
        }
    })

    it('rejoue le niveau de la session', () => {
        addition.startLevel('difficile')
        addition.newAddition()
        expect(S.lv).toBe('difficile')
        expect(S.custom).toBe(false)
    })

    it('garde la forme du calcul en mode personnalisé', () => {
        addition.startCustom({ a: 4587, b: 27 })
        addition.newAddition()
        expect(S.custom).toBe(true)
        expect(String(S.a)).toHaveLength(4)
        expect(String(S.b)).toHaveLength(2)
    })
})

describe('addition — déroulé', () => {
    it('demande la retenue après le chiffre', () => {
        addition.keyIn('3')
        addition.check()
        expect(S.res).toEqual([3])
        expect(S.ph).toBe('c')
        addition.choice(true)
        expect(S.j).toBe(1)
        expect(S.ph).toBe('r')
    })

    it('refuse un mauvais chiffre et une mauvaise retenue', () => {
        addition.keyIn('1')
        addition.check()
        expect(S.msg.type).toBe('warn')
        expect(S.msg.text).toContain('chiffre des unités')
        addition.keyIn('3')
        addition.check()
        addition.choice(false)
        expect(S.ph).toBe('c')
        expect(S.msg.type).toBe('warn')
    })

    it('réclame un chiffre avant de valider', () => {
        addition.check()
        expect(S.msg.type).toBe('bad')
    })

    it('fait recopier la retenue finale', () => {
        addition.startCustom({ a: 85, b: 47 })
        solve()
        expect(S.res).toEqual([2, 3, 1])
        expect(S.done).toBe(true)
    })

    it('l’indice ne donne pas le résultat', () => {
        addition.showHint()
        expect(S.msg.type).toBe('hint')
        expect(S.msg.text).not.toContain('13')
    })
})

describe('addition — points et félicitations', () => {
    it.each([
        ['facile', 5],
        ['moyen', 10],
        ['difficile', 15],
    ])('niveau %s : %i points', (level, points) => {
        addition.startLevel(level)
        solve()
        expect(appState.score).toBe(points)
        expect(S.msg.text).toContain(`+${points} points`)
    })

    it('mode personnalisé : 5 points', () => {
        solve()
        expect(appState.score).toBe(5)
    })

    it('ne donne les points qu’une fois, même après « Recommencer »', () => {
        solve()
        addition.restart()
        solve()
        expect(appState.score).toBe(5)
    })

    it('lance les confettis à la réussite', () => {
        const before = confettiState.burst
        solve()
        expect(confettiState.burst).toBe(before + 1)
    })
})

describe('addition — formulaire personnalisé', () => {
    it('exige des champs remplis et des entiers positifs', () => {
        expect(validateCustom({ a: '', b: '2' })).toBe('Remplis tous les champs.')
        expect(validateCustom({ a: '12,5', b: '2' })).toBe('Utilise des nombres entiers.')
        expect(validateCustom({ a: '0', b: '2' })).toMatch(/plus grands que 0/)
        expect(validateCustom({ a: '999000', b: '1000' })).toMatch(/trop grands/)
        expect(validateCustom({ a: '4 587', b: '2736' })).toBeNull()
    })

    it('lit le séparateur de milliers', () => {
        expect(parseCustom({ a: '4 587', b: '2736' })).toEqual({ a: 4587, b: 2736 })
    })
})
