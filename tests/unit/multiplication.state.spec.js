import { describe, it, expect, beforeEach } from 'vitest'
import * as multiplication from '../../src/exercises/multiplication/state'
import { validateCustom, parseCustom } from '../../src/exercises/multiplication/custom'
import { confettiState } from '../../src/lib/confetti'
import { appState } from '../../src/stores/app'

const S = multiplication.state

/** Valeur attendue de la case ou de la colonne en cours. */
const expected = () => (S.ph === 'm' ? S.lines[S.li].cells[S.k].value : S.sumCols[S.sj].r)

/** Résout la multiplication courante (bonnes réponses partout). */
const solve = () => {
    for (let guard = 0; guard < 100 && !S.done; guard++) {
        multiplication.keyIn(String(expected()))
        multiplication.check()
    }
}

beforeEach(() => {
    appState.score = 0
    multiplication.startCustom({ a: 347, b: 26 })
})

describe('multiplication — niveaux', () => {
    it.each([
        ['facile', 2, 1],
        ['moyen', 3, 2],
        ['difficile', 4, 3],
    ])('niveau %s : %i chiffres × %i chiffre(s)', (level, topDigits, bottomDigits) => {
        for (let i = 0; i < 300; i++) {
            const { a, b } = multiplication.drawMultiplication(level)
            expect(String(a)).toHaveLength(topDigits)
            expect(String(b)).toHaveLength(bottomDigits)
            expect(String(b)).not.toContain('0')
            expect(b).toBeGreaterThanOrEqual(2)
            expect(a % 10).not.toBe(0)
        }
    })

    it('startLevel démarre au niveau demandé (facile par défaut)', () => {
        multiplication.startLevel('difficile')
        expect(S.lv).toBe('difficile')
        expect(S.custom).toBe(false)
        expect(S.lines).toHaveLength(3)
        multiplication.startLevel('inconnu')
        expect(S.lv).toBe('facile')
        expect(S.lines).toHaveLength(1)
        expect(S.sumCols).toEqual([])
    })

    it('« Nouvelle multiplication » rejoue le niveau de session', () => {
        multiplication.startLevel('moyen')
        multiplication.newMultiplication()
        expect(S.lv).toBe('moyen')
        expect(String(S.a)).toHaveLength(3)
        expect(String(S.b)).toHaveLength(2)
    })

    it('en mode personnalisé, garde la forme du calcul', () => {
        multiplication.startCustom({ a: 4587, b: 32 })
        multiplication.newMultiplication()
        expect(S.custom).toBe(true)
        expect(String(S.a)).toHaveLength(4)
        expect(String(S.b)).toHaveLength(2)
    })
})

describe('multiplication — déroulé', () => {
    it('refuse une case vide', () => {
        multiplication.check()
        expect(S.msg.type).toBe('bad')
    })

    it('signale une erreur sans donner la réponse', () => {
        multiplication.keyIn('9')
        multiplication.check()
        expect(S.msg.type).toBe('warn')
        expect(S.msg.text).toContain('7 × 6')
        expect(S.msg.text).not.toContain('42')
        expect(S.k).toBe(0)
    })

    it('annonce la retenue après une bonne réponse', () => {
        multiplication.keyIn('2')
        multiplication.check()
        expect(S.msg.text).toContain('on retient 4')
        expect(S.k).toBe(1)
    })

    it('le pavé remplace l’entrée', () => {
        multiplication.keyIn('3')
        multiplication.keyIn('5')
        expect(S.entry).toBe('5')
        multiplication.keyIn('⌫')
        expect(S.entry).toBe('')
    })

    it('enchaîne lignes puis addition et attribue les points une seule fois', () => {
        multiplication.startLevel('moyen')
        const before = confettiState.burst
        for (let guard = 0; guard < 100 && S.ph === 'm'; guard++) {
            multiplication.keyIn(String(expected()))
            multiplication.check()
        }
        expect(S.ph).toBe('s')
        solve()
        expect(S.done).toBe(true)
        expect(Number([...S.res].reverse().join(''))).toBe(S.a * S.b)
        expect(appState.score).toBe(15)
        expect(confettiState.burst).toBe(before + 1)
        expect(S.msg.text).toContain('+15 points')

        multiplication.restart()
        solve()
        expect(appState.score).toBe(15)
    })

    it('niveau facile : pas d’addition, 10 points', () => {
        multiplication.startLevel('facile')
        solve()
        expect(S.done).toBe(true)
        expect(S.ph).toBe('m')
        expect(appState.score).toBe(10)
    })

    it('niveau difficile : 20 points, mode personnalisé : 5 points', () => {
        multiplication.startLevel('difficile')
        solve()
        expect(appState.score).toBe(20)
        multiplication.startCustom({ a: 47, b: 6 })
        solve()
        expect(appState.score).toBe(25)
    })

    it('l’indice ne donne pas le résultat', () => {
        multiplication.showHint()
        expect(S.msg.type).toBe('hint')
        expect(S.msg.text).not.toContain('42')
    })
})

describe('multiplication — formulaire personnalisé', () => {
    it('valide les saisies', () => {
        expect(validateCustom({ a: '', b: '6' })).toBe('Remplis tous les champs.')
        expect(validateCustom({ a: '12,5', b: '6' })).toBe('Utilise des nombres entiers.')
        expect(validateCustom({ a: '0', b: '6' })).toMatch(/plus grands que 0/)
        expect(validateCustom({ a: '12', b: '1000' })).toMatch(/3 chiffres/)
        expect(validateCustom({ a: '99999', b: '999' })).toMatch(/trop grands/)
        expect(validateCustom({ a: '4 587', b: '326' })).toBeNull()
        expect(parseCustom({ a: '4 587', b: '326' })).toEqual({ a: 4587, b: 326 })
    })
})
