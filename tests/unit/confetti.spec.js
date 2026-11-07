import { describe, it, expect, beforeEach } from 'vitest'
import * as division from '../../src/exercises/division/state'
import * as ruler from '../../src/exercises/ruler/state'
import * as subtraction from '../../src/exercises/subtraction/state'
import * as tables from '../../src/exercises/tables/state'
import { confettiState } from '../../src/lib/confetti'
import { appState } from '../../src/stores/app'

/**
 * Les confettis sont déclenchés par un compteur réactif unique
 * (`src/lib/confetti.js`) : chaque exercice appelle `fireConfetti()` au
 * moment de la réussite. On vérifie ici que le compteur s'incrémente **au
 * bon moment** (et seulement à la réussite).
 */

/** Réponses de 846 ÷ 4 (quotient 211, reste 2). */
const solveDivision = () => {
    const answers = ['2', '8', '0', '1', '4', '0', '1', '4', '2']
    for (const answer of answers) {
        division.keyIn(answer)
        division.checkStep()
        if (division.state.phase === 'b') division.bringDown()
    }
}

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

/** Répond à toutes les étapes de la droite graduée courante. */
const solveRuler = () => {
    for (let guard = 0; guard < 20 && !ruler.state.done; guard++) {
        const step = ruler.state.steps[ruler.state.i]
        if (!step) break
        const answer = step.k === 'N' ? step.a : step.a / ruler.state.u
        ruler.state.entry = String(answer)
        ruler.check()
    }
}

beforeEach(() => {
    appState.score = 0
    confettiState.burst = 0
})

describe('confettis — division', () => {
    beforeEach(() => {
        division.initDivision(846, 4, 'facile')
    })

    it('ne lance rien pendant la résolution', () => {
        division.keyIn('2')
        division.checkStep()
        expect(confettiState.burst).toBe(0)
    })

    it('déclenche une salve quand le calcul est terminé', () => {
        solveDivision()
        expect(division.state.done).toBe(true)
        expect(confettiState.burst).toBe(1)
    })
})

describe('confettis — droite graduée', () => {
    beforeEach(() => {
        ruler.startLevel('facile')
    })

    it('déclenche une salve quand la droite est résolue', () => {
        solveRuler()
        expect(ruler.state.done).toBe(true)
        expect(confettiState.burst).toBe(1)
    })

    it('ne lance rien sur une mauvaise réponse', () => {
        ruler.state.entry = '999999'
        ruler.check()
        expect(confettiState.burst).toBe(0)
    })
})

describe('confettis — soustraction', () => {
    it('déclenche une salve à la fin d’une soustraction réussie', () => {
        subtraction.start({ a: 523, b: 47, dp: 0 })
        solveSubtraction()
        expect(subtraction.state.done).toBe(true)
        expect(confettiState.burst).toBe(1)
    })

    it('ne lance rien quand la soustraction est une étape d’un autre exercice', () => {
        subtraction.startTask({ source: 'division', a: 100, b: 20, dp: 0 })
        solveSubtraction()
        expect(subtraction.state.done).toBe(true)
        expect(confettiState.burst).toBe(0)
    })
})

describe('confettis — tables de multiplication', () => {
    it('déclenche une salve quand la partie est gagnée', () => {
        tables.startLevel('facile', { mode: 'all' })
        tables.endRun(true)
        expect(confettiState.burst).toBe(1)
    })

    it('ne lance rien quand la partie est perdue', () => {
        tables.startLevel('facile', { mode: 'all' })
        tables.endRun(false)
        expect(confettiState.burst).toBe(0)
    })
})
