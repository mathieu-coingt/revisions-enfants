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
    division.initDivision(846, 4, 'cm1')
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

    it('rejoue le niveau CM1 (diviseur à un chiffre)', () => {
        division.initDivision(846, 4, 'cm1')
        division.newDivision()
        expect(division.state.mode).toBe('cm1')
        expect(division.state.divisor).toBeLessThan(10)
    })

    it('rejoue le niveau CM2 (diviseur à deux chiffres)', () => {
        division.initDivision(8464, 23, 'cm2')
        division.newDivision()
        expect(division.state.mode).toBe('cm2')
        expect(division.state.divisor).toBeGreaterThanOrEqual(11)
        expect(division.state.divisor).toBeLessThan(99)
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
    it('gagne 10 points en CM1', () => {
        division.initDivision(846, 4, 'cm1')
        solveDivision()

        expect(appState.score).toBe(10)
        expect(division.state.msg.text).toContain('+10 points')
    })

    it('gagne 15 points en CM2', () => {
        division.initDivision(846, 4, 'cm2')
        solveDivision()

        expect(appState.score).toBe(15)
        expect(division.state.msg.text).toContain('+15 points')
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
