import { reactive } from 'vue'
import { addScore, goTo } from '../../stores/app'
import { pointsForLevel, pointsGain } from '../../lib/score'
import { fireConfetti } from '../../lib/confetti'
import { rnd } from '../../lib/random'
import { ORD, buildInstruction, buildPaper, generateSteps } from './logic'

/**
 * État de l'exercice « division posée » + actions.
 * L'état vit dans le module (et non dans le composant) pour survivre aux
 * changements de vue : la division peut être quittée pour une soustraction
 * puis retrouvée intacte.
 */
export const state = reactive({
    dividend: 0,
    divisor: 0,
    digits: [],
    steps: [],
    si: 0,
    phase: 'q',
    quotient: '',
    mode: 'facile',
    done: false,
    scored: false,
    hint: false,
    msg: null,
    entry: '',
})

/* ---------- Démarrage ---------- */

/**
 * Niveaux de difficulté (bornes incluses) :
 * - Facile : dividende jusqu'aux centaines, diviseur à 1 chiffre ;
 * - Moyen : dividende jusqu'aux milliers, diviseur à 2 chiffres ;
 * - Difficile : dividende jusqu'à 99 000, diviseur à 2 chiffres (jamais plus).
 */
export const LEVELS = {
    facile: { dividend: [100, 999], divisor: [2, 9] },
    moyen: { dividend: [1000, 9999], divisor: [11, 99] },
    difficile: { dividend: [10000, 99000], divisor: [11, 99] },
}

/** Tire une division du niveau demandé. */
export function drawDivision(level) {
    const { dividend, divisor } = LEVELS[level] || LEVELS.facile
    return { dividend: rnd(dividend[0], dividend[1]), divisor: rnd(divisor[0], divisor[1]) }
}

/** Démarre un exercice de niveau 'facile' | 'moyen' | 'difficile' (choisi à l'écran des niveaux). */
export function startLevel(mode) {
    const level = LEVELS[mode] ? mode : 'facile'
    const { dividend, divisor } = drawDivision(level)
    initDivision(dividend, divisor, level)
}

/** Démarre un exercice « mon exercice » (nombres choisis par l'enfant). */
export const startCustom = ({ dividend, divisor }) => initDivision(dividend, divisor, 'custom')

export function initDivision(dividend, divisor, mode = state.mode) {
    state.mode = mode
    state.dividend = dividend
    state.divisor = divisor
    state.digits = String(dividend).split('').map(Number)
    state.quotient = ''
    state.si = 0
    state.phase = 'q'
    state.done = false
    state.scored = false
    state.hint = false
    state.msg = null
    state.entry = ''
    state.steps = generateSteps(state.digits, state.divisor)
}

/**
 * Nouvelle division : on reste sur le niveau choisi au départ.
 * - Facile / Moyen / Difficile : on rejoue le même niveau.
 * - Perso : on garde la « forme » du calcul personnalisé (même nombre de
 *   chiffres pour le dividende et le diviseur).
 */
export function newDivision() {
    if (state.mode !== 'custom') {
        startLevel(state.mode)
        return
    }

    const divisorDigits = Math.min(3, Math.max(1, String(state.divisor).length))
    const dividendDigits = Math.max(String(state.dividend).length, divisorDigits + 1)
    const divisor = rnd(divisorDigits === 1 ? 2 : Math.pow(10, divisorDigits - 1), Math.pow(10, divisorDigits) - 1)
    const minDividend = Math.max(Math.pow(10, dividendDigits - 1), divisor + 1)
    const maxDividend = Math.pow(10, dividendDigits) - 1
    initDivision(rnd(minDividend, maxDividend), divisor, 'custom')
}

export const restartDivision = () => initDivision(state.dividend, state.divisor, state.mode)

/* ---------- Interactions ---------- */

const setMsg = (type, text) => { state.msg = { type, text } }

/** Niveau retenu pour le barème des points ('facile' | 'moyen' | 'difficile' | 'perso'). */
const scoreLevel = () => (state.mode === 'custom' ? 'perso' : state.mode)

function advance(phase, msg) {
    state.phase = phase
    state.hint = false
    state.entry = ''
    state.msg = { type: 'ok', text: msg }
    if (phase === 'done') {
        state.done = true
        // Félicitations : des confettis sautent pour la réussite.
        fireConfetti()
        if (!state.scored) {
            const points = pointsForLevel(scoreLevel(), 'division')
            addScore(points)
            state.scored = true
            state.msg = { type: 'ok', icon: 'trophy', text: `${msg} ${pointsGain(points)}` }
        }
    }
}

export function checkStep() {
    if (state.done || state.phase === 'b' || !state.steps.length) return

    const raw = state.phase === 'r' ? state.entry.split('').reverse().join('') : state.entry
    if (raw === '') {
        setMsg('bad', 'Écris un nombre dans la case jaune !')
        return
    }

    const value = parseInt(raw, 10)
    const step = state.steps[state.si]
    const divisor = state.divisor

    if (state.phase === 'q') {
        if (value === step.q) {
            state.quotient += step.q
            if (step.q === 0) advance(step.last ? 'done' : 'b', `Exact : ${divisor} ne rentre pas dans ${step.w}, on écrit 0 au quotient.`)
            else advance('p', `Correct ! Le chiffre ${step.q} va au quotient.`)
        } else if (value > step.q) {
            setMsg('warn', `Trop grand ! ${value} × ${divisor} = ${value * divisor}, ça dépasse ${step.w}. Essaie un chiffre plus petit.`)
        } else {
            setMsg('warn', `Trop petit ! ${value} × ${divisor} = ${value * divisor} et il reste ${step.w - value * divisor}, qui est encore plus grand que ${divisor}. Essaie plus grand.`)
        }
    } else if (state.phase === 'p') {
        if (value === step.p) advance('r', `Bien joué ! ${step.p} s’écrit sous ${step.w}.`)
        else setMsg('warn', `Pas tout à fait. Calcule ${step.q} × ${divisor} ; la table d’aide peut t’aider.`)
    } else if (state.phase === 'r') {
        if (value === step.r) {
            advance(step.last ? 'done' : 'b', step.last ? `Le reste est ${step.r}.` : `Bravo ! Il reste ${step.r}. Maintenant, on abaisse le chiffre suivant.`)
        } else {
            setMsg('warn', `Pas tout à fait. Calcule ${step.w} − ${step.p}.` + (value >= divisor ? ` Rappel : le reste doit être plus petit que ${divisor}.` : ''))
        }
    }
}

export function keyIn(key) {
    if (key === '⌫') {
        keyDel()
        return
    }
    if (state.done || state.phase === 'b' || !state.steps.length) return
    const step = state.steps[state.si]
    const expected = state.phase === 'q' ? step.q : state.phase === 'p' ? step.p : step.r
    if (state.entry.length >= String(expected).length + (state.phase === 'r' ? 0 : 1)) return
    state.entry += key
}

export function keyDel() {
    state.entry = state.entry.slice(0, -1)
}

export function bringDown() {
    state.si++
    state.phase = 'q'
    state.hint = false
    state.entry = ''
    const step = state.steps[state.si]
    state.msg = { type: 'ok', text: `Tu as abaissé le ${state.digits[step.end]}. La nouvelle tranche est ${step.w}.` }
}

export function showHint() {
    if (!state.steps.length) return
    const step = state.steps[state.si]
    const divisor = state.divisor
    state.hint = true
    state.msg = {
        type: 'hint',
        text: state.phase === 'q'
            ? `Dans la table de ${divisor}, cherche le plus grand résultat qui ne dépasse pas ${step.w}.`
            : state.phase === 'p'
                ? `Cherche la ligne « ${step.q} × ${divisor} » : la table d’aide peut t’aider.`
                : `Pose la soustraction ${step.w} − ${step.p}. Le reste doit être plus petit que ${divisor}.`,
    }
}

/* ---------- Exercices liés ---------- */

/** Retour de la soustraction : le reste est pré-rempli dans la case jaune. */
export function resumeFromSubs() {
    const step = state.steps[state.si]
    if (!step) return
    state.entry = String(step.r).split('').reverse().join('')
    goTo('division')
}

/* ---------- Valeurs dérivées ---------- */

export const paper = () => buildPaper(state)
export const instruction = () => buildInstruction(state)
export const currentStep = () => ORD[state.phase]
