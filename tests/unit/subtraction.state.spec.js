import { describe, it, expect, beforeEach } from 'vitest'
import * as subtraction from '../../src/exercises/subtraction/state'
import { appState } from '../../src/stores/app'

/** Répond à toutes les colonnes de la soustraction courante. */
const solveSubtraction = () => {
    for (let guard = 0; guard < 20 && !subtraction.state.done; guard++) {
        const column = subtraction.state.cols[subtraction.state.j]
        if (subtraction.state.ph === 'c') {
            subtraction.choice(column.need ? false : true)
        }
        subtraction.keyIn(String(column.r))
        subtraction.check()
    }
}

beforeEach(() => {
    appState.score = 0
    appState.view = 'home'
    subtraction.start({ a: 523, b: 47, dp: 0 })
})

describe('soustraction — démarrage', () => {
    it('prépare le calcul', () => {
        expect(subtraction.state.a).toBe(523)
        expect(subtraction.state.b).toBe(47)
        expect(subtraction.state.cols).toHaveLength(3)
        expect(subtraction.state.ph).toBe('c')
        expect(subtraction.state.resLen).toBe(3)
    })

    it('remet le calcul à zéro au recommencement', () => {
        subtraction.state.j = 2
        subtraction.restart()
        expect(subtraction.state.j).toBe(0)
        expect(subtraction.state.res).toEqual([])
        expect(subtraction.state.done).toBe(false)
    })

    it('conserve le niveau de la session', () => {
        subtraction.start()
        const lv = subtraction.state.lv
        subtraction.newSubtraction()
        expect(subtraction.state.lv).toBe(lv)
    })

    it('conserve le nombre de chiffres en mode personnalisé', () => {
        subtraction.start({ a: 5321, b: 287, dp: 0 })
        subtraction.newSubtraction()
        expect(String(subtraction.state.a).length).toBe(4)
        expect(subtraction.state.b).toBeLessThan(subtraction.state.a)
    })
})

describe('soustraction — comparaison des colonnes', () => {
    it('refuse une comparaison incorrecte', () => {
        subtraction.choice(true) // la colonne des unités a besoin d’une retenue
        expect(subtraction.state.ph).toBe('c')
        expect(subtraction.state.msg.type).toBe('warn')
    })

    it('accepte « j’ajoute 10 » quand une retenue est nécessaire', () => {
        subtraction.choice(false)
        expect(subtraction.state.ph).toBe('r')
        expect(subtraction.state.msg.type).toBe('ok')
        expect(subtraction.state.msg.text).toContain('ajoute 10')
    })

    it('accepte « oui, je peux » quand la retenue n’est pas nécessaire', () => {
        subtraction.start({ a: 523, b: 23, dp: 0 })
        subtraction.choice(true)
        expect(subtraction.state.ph).toBe('r')
    })
})

describe('soustraction — saisie du résultat', () => {
    it('refuse une saisie vide', () => {
        subtraction.choice(false)
        subtraction.check()
        expect(subtraction.state.msg.type).toBe('bad')
    })

    it('avertit si le chiffre est faux', () => {
        subtraction.choice(false)
        subtraction.keyIn('9')
        subtraction.check()
        expect(subtraction.state.msg.type).toBe('warn')
        expect(subtraction.state.res).toEqual([])
    })

    it('remplace la saisie à chaque chiffre (un seul chiffre à la fois)', () => {
        subtraction.choice(false)
        subtraction.keyIn('7')
        subtraction.keyIn('2')
        expect(subtraction.state.entry).toBe('2')
    })

    it('termine le calcul et attribue les points', () => {
        const expected = [6, 7, 4]
        for (const digit of expected) {
            if (subtraction.state.ph === 'c') {
                subtraction.choice(subtraction.state.cols[subtraction.state.j].need ? false : true)
            }
            subtraction.keyIn(String(digit))
            subtraction.check()
        }
        expect(subtraction.state.done).toBe(true)
        expect(subtraction.state.res).toEqual(expected)
        expect(appState.score).toBe(5)
    })
})

describe('soustraction — barème des points', () => {
    it.each([
        ['facile', 5],
        ['moyen', 10],
        ['difficile', 15],
    ])('gagne les points du niveau %s', (level, points) => {
        subtraction.startLevel(level)
        solveSubtraction()

        expect(subtraction.state.done).toBe(true)
        expect(subtraction.state.lv).toBe(level)
        expect(appState.score).toBe(points)
        expect(subtraction.state.msg.text).toContain(`+${points} points`)
    })

    it('gagne 5 points en mode personnalisé', () => {
        subtraction.start({ a: 523, b: 47, dp: 0 })
        solveSubtraction()

        expect(subtraction.state.done).toBe(true)
        expect(appState.score).toBe(5)
        expect(subtraction.state.msg.text).toContain('+5 points')
    })
})

describe('soustraction — ouverte depuis un autre exercice', () => {
    it('mémorise l’origine et ne donne pas de points', () => {
        subtraction.startTask({ source: 'division', a: 100, b: 20, dp: 0 })
        expect(subtraction.state.ret).toBe('division')
        expect(appState.view).toBe('subs')

        const expected = [0, 8]
        for (const digit of expected) {
            if (subtraction.state.ph === 'c') {
                subtraction.choice(subtraction.state.cols[subtraction.state.j].need ? false : true)
            }
            subtraction.keyIn(String(digit))
            subtraction.check()
        }
        expect(subtraction.state.done).toBe(true)
        expect(appState.score).toBe(0)
    })
})

describe('soustraction — niveaux', () => {
    it('ne pose que des dizaines, sans retenue, au niveau Facile', () => {
        for (let i = 0; i < 200; i++) {
            const { a, b } = subtraction.drawSubtraction('facile')
            expect(a).toBeGreaterThanOrEqual(10)
            expect(a).toBeLessThanOrEqual(99)
            expect(b).toBeGreaterThanOrEqual(10)
            expect(b).toBeLessThan(a)
            expect(a % 10).toBeGreaterThanOrEqual(b % 10)
        }
    })

    it('pose des centaines et des milliers (jusqu’à 9 999) au niveau Moyen', () => {
        for (let i = 0; i < 200; i++) {
            const { a, b } = subtraction.drawSubtraction('moyen')
            expect(a).toBeGreaterThanOrEqual(1000)
            expect(a).toBeLessThanOrEqual(9999)
            expect(b).toBeGreaterThanOrEqual(100)
            expect(b).toBeLessThan(a)
        }
    })

    it('va jusqu’à 99 000 au niveau Difficile', () => {
        for (let i = 0; i < 200; i++) {
            const { a, b } = subtraction.drawSubtraction('difficile')
            expect(a).toBeGreaterThanOrEqual(10000)
            expect(a).toBeLessThanOrEqual(99000)
            expect(b).toBeLessThan(a)
        }
    })

    it('rejoue le niveau choisi à chaque nouvelle soustraction', () => {
        subtraction.startLevel('difficile')
        subtraction.newSubtraction()
        expect(subtraction.state.lv).toBe('difficile')
        expect(subtraction.state.a).toBeGreaterThanOrEqual(10000)
    })

    it('démarre au niveau Facile pour un niveau inconnu', () => {
        subtraction.startLevel('cm2')
        expect(subtraction.state.lv).toBe('facile')
    })
})
