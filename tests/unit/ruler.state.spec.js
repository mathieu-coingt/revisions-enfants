import { describe, it, expect, beforeEach } from 'vitest'
import * as ruler from '../../src/exercises/ruler/state'
import { appState } from '../../src/stores/app'

/** 9,4 → 10,4, 10 intervalles, flèche sur le trait n°4. */
const CUSTOM = { d: 1, u: 10, s: 94, N: 10, h: 1, a: 4 }

/** Répond à toutes les étapes de la droite courante (valeurs calculées). */
const solveRuler = () => {
    for (let guard = 0; guard < 50 && !ruler.state.done; guard++) {
        const step = ruler.state.steps[ruler.state.i]
        const answer = step.k === 'N'
            ? String(step.a)
            : String(step.a / ruler.state.u).replace('.', ',')
        for (const char of answer) ruler.keyIn(char)
        ruler.check()
    }
}

beforeEach(() => {
    appState.score = 0
    appState.view = 'home'
    ruler.start(CUSTOM)
})

describe('droite graduée — démarrage', () => {
    it('charge le scénario', () => {
        expect(ruler.state.N).toBe(10)
        expect(ruler.state.a).toBe(4)
        expect(ruler.state.i).toBe(0)
        expect(ruler.state.entry).toBe('')
        expect(ruler.state.direct).toBe(false)
    })

    it('conserve le niveau de la session', () => {
        ruler.start()
        const lv = ruler.state.lv
        ruler.newRuler()
        expect(ruler.state.lv).toBe(lv)
    })

    it('garde la même droite mais déplace la flèche en mode personnalisé', () => {
        ruler.newRuler()
        expect(ruler.state.N).toBe(10)
        expect(ruler.state.h).toBe(1)
        expect(ruler.state.s).toBe(94)
        expect(ruler.state.a).toBeGreaterThanOrEqual(1)
        expect(ruler.state.a).toBeLessThan(ruler.state.N)
    })
})

describe('droite graduée — saisie', () => {
    it('refuse la virgule pendant l’étape « compte les intervalles »', () => {
        ruler.keyIn('9')
        ruler.keyIn(',')
        expect(ruler.state.entry).toBe('9')
    })

    it('accepte la virgule décimale une fois l’étape « intervalle » atteinte', () => {
        ruler.state.i = 2
        ruler.keyIn('9')
        ruler.keyIn(',')
        ruler.keyIn('5')
        expect(ruler.state.entry).toBe('9,5')
    })

    it('efface le dernier caractère', () => {
        ruler.state.i = 2
        ruler.keyIn('9')
        ruler.keyIn(',')
        ruler.keyIn('5')
        ruler.keyIn('⌫')
        expect(ruler.state.entry).toBe('9,')
    })

    it('refuse une seconde virgule', () => {
        ruler.state.i = 2
        ruler.keyIn('9')
        ruler.keyIn(',')
        ruler.keyIn(',')
        expect(ruler.state.entry).toBe('9,')
    })
})

describe('droite graduée — validation pas à pas', () => {
    it('avertit sur une mauvaise réponse', () => {
        ruler.keyIn('9')
        ruler.check()
        expect(ruler.state.msg.type).toBe('warn')
        expect(ruler.state.i).toBe(0)
    })

    it('avance étape par étape et journalise le raisonnement', () => {
        const answers = ['10', '1', '0,1', '9,5', '9,6', '9,7', '9,8']
        for (const answer of answers) {
            for (const char of answer) ruler.keyIn(char)
            ruler.check()
        }
        expect(ruler.state.done).toBe(true)
        expect(ruler.state.i).toBe(ruler.state.steps.length)
        expect(ruler.state.log.length).toBe(7)
        expect(appState.score).toBe(5)
    })
})

describe('droite graduée — barème des points', () => {
    it.each([
        ['facile', 5],
        ['moyen', 10],
        ['difficile', 15],
    ])('gagne les points du niveau %s', (level, points) => {
        ruler.startLevel(level)
        solveRuler()

        expect(ruler.state.done).toBe(true)
        expect(ruler.state.lv).toBe(level)
        expect(appState.score).toBe(points)
        expect(ruler.state.msg.text).toContain(`+${points} points`)
    })

    it('rejoue le niveau choisi à chaque nouvelle droite', () => {
        ruler.startLevel('moyen')
        for (let i = 0; i < 20; i++) {
            ruler.newRuler()
            expect(ruler.state.lv).toBe('moyen')
        }
    })

    it('gagne 5 points en mode personnalisé', () => {
        ruler.start(CUSTOM)
        solveRuler()

        expect(ruler.state.done).toBe(true)
        expect(appState.score).toBe(5)
        expect(ruler.state.msg.text).toContain('+5 points')
    })
})

describe('droite graduée — mode « je connais la réponse »', () => {
    it('repart en mode pas à pas si la réponse est fausse', () => {
        ruler.toggleDirect()
        expect(ruler.state.direct).toBe(true)
        ruler.keyIn('9')
        ruler.check()
        expect(ruler.state.direct).toBe(false)
        expect(ruler.state.msg.type).toBe('warn')
    })

    it('termine l’exercice si la réponse directe est juste', () => {
        ruler.toggleDirect()
        for (const char of '9,8') ruler.keyIn(char)
        ruler.check()
        expect(ruler.state.done).toBe(true)
        expect(appState.score).toBe(5)
    })
})

describe('droite graduée — comparaison sans arrondi', () => {
    it('refuse une réponse directe qui n’est juste qu’une fois arrondie', () => {
        // Réponse attendue : 9,8 → 9,82 et 9,77 arrondissaient à 9,8.
        for (const wrong of ['9,82', '9,77']) {
            ruler.start(CUSTOM)
            ruler.toggleDirect()
            for (const char of wrong) ruler.keyIn(char)
            ruler.check()
            expect(ruler.state.done).toBe(false)
        }
    })

    it('accepte une réponse juste écrite avec des zéros en plus', () => {
        ruler.toggleDirect()
        for (const char of '9,80') ruler.keyIn(char)
        ruler.check()
        expect(ruler.state.done).toBe(true)
    })

    it('refuse une étape pas à pas qui n’est juste qu’une fois arrondie', () => {
        for (const char of '10') ruler.keyIn(char)
        ruler.check()
        expect(ruler.state.steps[ruler.state.i].k).toBe('D')
        // Distance attendue : 1 (10,4 − 9,4) → 1,04 ne doit pas passer.
        for (const char of '1,04') ruler.keyIn(char)
        ruler.check()
        expect(ruler.state.msg.type).toBe('warn')
        expect(ruler.state.steps[ruler.state.i].k).toBe('D')
    })
})

describe('droite graduée — retour de la soustraction', () => {
    it('pré-remplit la distance', () => {
        ruler.resumeFromSubs()
        expect(ruler.state.entry).toBe('1')
        expect(appState.view).toBe('ruler')
    })

    it('pré-remplit une distance ≥ 1000 sans séparateur de milliers et la valide', () => {
        // 1 000 → 3 000 en 10 intervalles : distance 2 000.
        ruler.start({ d: 0, u: 1, s: 1000, N: 10, h: 200, a: 4 })
        for (const char of '10') ruler.keyIn(char)
        ruler.check()
        expect(ruler.state.steps[ruler.state.i].k).toBe('D')

        ruler.resumeFromSubs()
        expect(ruler.state.entry).toBe('2000')
        ruler.check()
        expect(ruler.state.msg.type).toBe('ok')
        expect(ruler.state.steps[ruler.state.i].k).toBe('h')
    })

    it('accepte une saisie contenant un séparateur de milliers', () => {
        ruler.start({ d: 0, u: 1, s: 1000, N: 10, h: 200, a: 4 })
        for (const char of '10') ruler.keyIn(char)
        ruler.check()
        ruler.state.entry = '2 000'
        ruler.check()
        expect(ruler.state.msg.type).toBe('ok')
    })
})
