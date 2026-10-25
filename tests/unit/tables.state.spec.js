import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import * as tables from '../../src/exercises/tables/state'
import { appState } from '../../src/stores/app'
import { GOAL } from '../../src/exercises/tables/logic'

/** Saisit une réponse (chiffre par chiffre) puis la valide. */
const answer = (value) => {
    for (const digit of String(value)) tables.keyIn(digit)
    tables.submit()
}

beforeEach(() => {
    appState.score = 0
    tables.startLevel('facile', { mode: 'one', table: 7 })
})

afterEach(() => {
    tables.abandon()
    vi.useRealTimers()
})

describe('tables — démarrage', () => {
    it('lance une partie avec le niveau et les tables choisis', () => {
        expect(tables.state.phase).toBe('play')
        expect(tables.state.level).toBe('facile')
        expect(tables.state.mode).toBe('one')
        expect(tables.state.table).toBe(7)
        expect(tables.state.remaining).toBe(120)
        expect(tables.state.runScore).toBe(0)
        expect(tables.state.question.a).toBe(7)
    })

    it('démarre sur toutes les tables par défaut', () => {
        tables.startLevel('moyen')
        expect(tables.state.mode).toBe('all')
        expect(tables.state.table).toBeNull()
        expect(tables.state.remaining).toBe(90)
    })

    it('rejoue la même configuration', () => {
        tables.newGame()
        expect(tables.state.level).toBe('facile')
        expect(tables.state.mode).toBe('one')
        expect(tables.state.table).toBe(7)
        expect(tables.state.runScore).toBe(0)
        expect(tables.state.results).toHaveLength(0)
    })
})

describe('tables — saisie', () => {
    it('accueille les chiffres', () => {
        tables.keyIn('5')
        tables.keyIn('6')
        expect(tables.state.entry).toBe('56')
    })

    it('efface le dernier chiffre', () => {
        tables.keyIn('5')
        tables.keyIn('6')
        tables.keyIn('⌫')
        expect(tables.state.entry).toBe('5')
    })

    it('limite la saisie à 3 chiffres', () => {
        tables.keyIn('1')
        tables.keyIn('2')
        tables.keyIn('3')
        tables.keyIn('4')
        expect(tables.state.entry).toBe('123')
    })
})

describe('tables — bonnes et mauvaises réponses', () => {
    it('gagne 10 points et journalise la multiplication', () => {
        const { product } = tables.state.question
        answer(product)
        expect(tables.state.runScore).toBe(10)
        expect(tables.state.results).toHaveLength(1)
        expect(tables.state.results[0].attempts).toEqual([{ value: product, status: 'correct' }])
    })

    it('retire 5 points, mémorise la mauvaise réponse et vide la saisie', () => {
        tables.state.runScore = 20
        const wrong = tables.state.question.product + 1
        answer(wrong)
        expect(tables.state.runScore).toBe(15)
        expect(tables.state.mistakes).toEqual([wrong])
        expect(tables.state.entry).toBe('')
        expect(tables.state.results).toHaveLength(0)
    })

    it('ne descend jamais sous 0', () => {
        tables.state.runScore = 3
        answer(tables.state.question.product + 1)
        expect(tables.state.runScore).toBe(0)
    })

    it('permet de réessayer : la multiplication n’est journalisée qu’une fois', () => {
        const { product } = tables.state.question
        answer(product + 1)
        answer(product + 2)
        answer(product)
        expect(tables.state.mistakes).toEqual([])
        expect(tables.state.results).toHaveLength(1)
        // La ligne conserve toutes les saisies, dans l'ordre.
        expect(tables.state.results[0].attempts).toEqual([
            { value: product + 1, status: 'wrong' },
            { value: product + 2, status: 'wrong' },
            { value: product, status: 'correct' },
        ])
    })

    it('refuse une saisie vide', () => {
        tables.submit()
        expect(tables.state.runScore).toBe(0)
        expect(tables.state.msg.type).toBe('bad')
    })
})

describe('tables — passer une multiplication', () => {
    it('passe à la suivante en retirant 2 points', () => {
        tables.state.runScore = 20
        const before = tables.state.question.key
        tables.pass()
        expect(tables.state.runScore).toBe(18)
        expect(tables.state.results).toHaveLength(1)
        // La ligne se termine par un passage.
        expect(tables.state.results[0].attempts).toEqual([{ value: null, status: 'skipped' }])
        expect(tables.state.question.key).not.toBe(before)
    })

    it('conserve les erreurs dans la ligne d’une multiplication passée', () => {
        const wrong = tables.state.question.product + 1
        answer(wrong)
        tables.pass()
        expect(tables.state.results[0].attempts).toEqual([
            { value: wrong, status: 'wrong' },
            { value: null, status: 'skipped' },
        ])
    })

    it('ne descend jamais sous 0 après un passage', () => {
        tables.state.runScore = 1
        tables.pass()
        expect(tables.state.runScore).toBe(0)
    })

    it('réinitialise le bloc de statut au passage', () => {
        tables.state.msg = { type: 'warn', text: 'Pas tout à fait : -5 points. Réessaie !' }
        tables.pass()
        // Le bloc de statut repart de la consigne (le coût du passage est
        // indiqué sur le bouton « Passer »).
        expect(tables.state.msg).toBeNull()
    })
})

describe('tables — bloc de statut', () => {
    it('affiche le message de succès puis le réinitialise à la multiplication suivante', () => {
        vi.useFakeTimers()
        tables.startLevel('facile', { mode: 'one', table: 7 })
        answer(tables.state.question.product)
        expect(tables.state.msg.type).toBe('ok')
        vi.advanceTimersByTime(1000)
        expect(tables.state.msg).toBeNull()
    })

    it('annonce les points gagnés dans le message de succès', () => {
        answer(tables.state.question.product)
        expect(tables.state.msg.text).toContain('Correct !')
        expect(tables.state.msg.text).toContain('+10 points')
    })

    it('garde le message d\'erreur tant que l\'enfant réessaie', () => {
        const product = tables.state.question.product
        answer(product + 1)
        expect(tables.state.msg.type).toBe('warn')
        expect(tables.state.msg.text).toContain('-5 points')
    })
})

describe('tables — fin de partie', () => {
    it('gagne les points du niveau quand l’objectif est atteint', () => {
        vi.useFakeTimers()
        tables.startLevel('facile', { mode: 'one', table: 7 })
        tables.state.runScore = GOAL - 10
        answer(tables.state.question.product)
        vi.advanceTimersByTime(1000)
        expect(tables.state.phase).toBe('over')
        expect(tables.state.won).toBe(true)
        expect(appState.score).toBe(10)
    })

    it('ne gagne aucun point si l’objectif n’est pas atteint', () => {
        vi.useFakeTimers()
        tables.startLevel('facile', { mode: 'one', table: 7 })
        tables.state.runScore = 50
        tables.state.remaining = 1
        vi.advanceTimersByTime(1000)
        expect(tables.state.phase).toBe('over')
        expect(tables.state.won).toBe(false)
        expect(appState.score).toBe(0)
    })

    it('termine la multiplication en cours par un passage', () => {
        vi.useFakeTimers()
        tables.startLevel('facile', { mode: 'one', table: 7 })
        tables.state.remaining = 1
        vi.advanceTimersByTime(1000)
        const last = tables.state.results[tables.state.results.length - 1]
        // Une ligne se termine toujours par un succès ou un passage.
        expect(last.attempts).toEqual([{ value: null, status: 'skipped' }])
    })

    it('crédite les points une seule fois', () => {
        vi.useFakeTimers()
        tables.startLevel('facile', { mode: 'one', table: 7 })
        tables.state.runScore = GOAL - 10
        answer(tables.state.question.product)
        vi.advanceTimersByTime(1000)
        tables.endRun(true)
        expect(appState.score).toBe(10)
    })
})

describe('tables — abandon', () => {
    it('efface la partie', () => {
        answer(tables.state.question.product)
        tables.abandon()
        expect(tables.state.phase).toBe('idle')
        expect(tables.state.runScore).toBe(0)
        expect(tables.state.results).toHaveLength(0)
        expect(tables.state.remaining).toBe(0)
    })
})
