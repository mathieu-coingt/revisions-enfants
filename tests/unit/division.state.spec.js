import { describe, it, expect, beforeEach } from 'vitest'
import * as division from '../../src/exercises/division/state'
import { appState } from '../../src/stores/app'

/** Réponses de 846 ÷ 4 (quotient 211, reste 2). */
const solveDivision = () => {
    const answers = ['2', '8', '0', '1', '4', '0', '1', '4', '2']
    for (const answer of answers) {
        division.keyIn(answer)
        division.checkStep()
        if (division.state.phase === 'b') division.bringDown()
    }
}

beforeEach(() => {
    appState.score = 0
    division.initDivision(846, 4, 'facile')
})

describe('division — démarrage', () => {
    it('initialise le calcul', () => {
        expect(division.state.digits).toEqual([8, 4, 6])
        expect(division.state.divisor).toBe(4)
        expect(division.state.phase).toBe('q')
        expect(division.state.quotient).toBe('')
        expect(division.state.entry).toBe('')
        expect(division.state.steps).toHaveLength(3)
    })

    it('conserve le dividende au recommencement', () => {
        division.restartDivision()
        expect(division.state.dividend).toBe(846)
        expect(division.state.divisor).toBe(4)
        expect(division.state.phase).toBe('q')
    })

    it('conserve la « forme » du calcul en mode personnalisé', () => {
        division.initDivision(846, 4, 'custom')
        division.newDivision()
        expect(division.state.mode).toBe('custom')
        expect(division.state.digits.length).toBe(3)
        expect(String(division.state.divisor).length).toBe(1)
    })

    it('rejoue le niveau Facile (jusqu’aux centaines, diviseur à un chiffre)', () => {
        division.initDivision(846, 4, 'facile')
        for (let i = 0; i < 50; i++) {
            division.newDivision()
            expect(division.state.mode).toBe('facile')
            expect(division.state.dividend).toBeGreaterThanOrEqual(100)
            expect(division.state.dividend).toBeLessThanOrEqual(999)
            expect(division.state.divisor).toBeGreaterThanOrEqual(2)
            expect(division.state.divisor).toBeLessThanOrEqual(9)
        }
    })

    it('rejoue le niveau Moyen (jusqu’aux milliers, diviseur à deux chiffres)', () => {
        division.initDivision(8464, 23, 'moyen')
        for (let i = 0; i < 50; i++) {
            division.newDivision()
            expect(division.state.mode).toBe('moyen')
            expect(division.state.dividend).toBeGreaterThanOrEqual(1000)
            expect(division.state.dividend).toBeLessThanOrEqual(9999)
            expect(String(division.state.divisor)).toHaveLength(2)
        }
    })

    it('rejoue le niveau Difficile (jusqu’à 99 000, diviseur à trois chiffres)', () => {
        division.initDivision(84640, 230, 'difficile')
        for (let i = 0; i < 50; i++) {
            division.newDivision()
            expect(division.state.mode).toBe('difficile')
            expect(division.state.dividend).toBeGreaterThanOrEqual(10000)
            expect(division.state.dividend).toBeLessThanOrEqual(99000)
            expect(String(division.state.divisor)).toHaveLength(3)
        }
    })

    it('démarre au niveau Facile pour un niveau inconnu', () => {
        division.startLevel('cm1')
        expect(division.state.mode).toBe('facile')
    })
})

describe('division — saisie et validation', () => {
    it('refuse une saisie vide', () => {
        division.checkStep()
        expect(division.state.msg.type).toBe('bad')
        expect(division.state.phase).toBe('q')
    })

    it('avertit si la réponse est trop grande', () => {
        division.keyIn('9')
        division.checkStep()
        expect(division.state.msg.type).toBe('warn')
        expect(division.state.msg.text).toContain('Trop grand')
        expect(division.state.phase).toBe('q')
    })

    it('avertit si la réponse est trop petite', () => {
        division.keyIn('1')
        division.checkStep()
        expect(division.state.msg.text).toContain('Trop petit')
    })

    it('avance de la phase « divise » à « multiplie »', () => {
        division.keyIn('2')
        division.checkStep()
        expect(division.state.phase).toBe('p')
        expect(division.state.msg.type).toBe('ok')
        expect(division.state.quotient).toBe('2')
    })

    it('avance de « multiplie » à « soustrais »', () => {
        division.keyIn('2')
        division.checkStep()
        division.keyIn('8')
        division.checkStep()
        expect(division.state.phase).toBe('r')
    })

    it('passe par la phase « abaisse » entre deux tranches', () => {
        division.keyIn('2')
        division.checkStep()
        division.keyIn('8')
        division.checkStep()
        division.keyIn('0')
        division.checkStep()
        expect(division.state.phase).toBe('b')
        division.bringDown()
        expect(division.state.si).toBe(1)
        expect(division.state.phase).toBe('q')
    })

    it('termine le calcul et attribue les points une seule fois', () => {
        solveDivision()

        expect(division.state.done).toBe(true)
        expect(division.state.quotient).toBe('211')
        expect(appState.score).toBe(10)

        division.checkStep()
        expect(appState.score).toBe(10)
    })
})

describe('division — barème des points', () => {
    it.each([
        ['facile', 10],
        ['moyen', 15],
        ['difficile', 20],
    ])('gagne les points du niveau %s', (level, points) => {
        division.initDivision(846, 4, level)
        solveDivision()

        expect(appState.score).toBe(points)
        expect(division.state.msg.text).toContain(`+${points} points`)
    })

    it('gagne 5 points en mode personnalisé', () => {
        division.initDivision(846, 4, 'custom')
        solveDivision()

        expect(appState.score).toBe(5)
        expect(division.state.msg.text).toContain('+5 points')
    })
})

describe('division — convention inversée du reste', () => {
    beforeEach(() => {
        appState.score = 0
        division.initDivision(1234, 23)
    })

    it('stocke la saisie du reste à l’envers (unités d’abord)', () => {
        division.state.si = 1
        division.state.phase = 'r'
        division.keyIn('5')
        division.keyIn('1')
        expect(division.state.entry).toBe('51')
    })

    it('inverse la chaîne avant de comparer avec le reste attendu (15)', () => {
        division.state.si = 1
        division.state.phase = 'r'
        division.keyIn('5')
        division.keyIn('1')
        division.checkStep()
        expect(division.state.done).toBe(true)
    })

    it('pré-remplit le reste à l’envers au retour de la soustraction', () => {
        division.state.si = 1
        division.state.phase = 'r'
        division.resumeFromSubs()
        expect(division.state.entry).toBe('51')
        expect(appState.view).toBe('division')
    })
})
