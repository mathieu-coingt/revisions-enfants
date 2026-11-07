import { reactive } from 'vue'
import { addScore, goTo } from '../../stores/app'
import { fireConfetti } from '../../lib/confetti'
import { pointsForLevel, pointsGain } from '../../lib/score'
import { rnd } from '../../lib/random'
import { matchesScaled } from '../../lib/number'
import { MAX_ENTRY_LENGTH } from './custom'
import { RULER_LEVELS, buildHint, buildInstruction, buildSvg, createRuler, formatRuler } from './logic'

/**
 * État de l'exercice « droite graduée » + actions.
 * L'état vit dans le module pour survivre aux changements de vue.
 */
export const state = reactive(createRuler())

/**
 * Niveau retenu pour la session : tiré UNE seule fois puis jamais changé,
 * pour que « Nouvelle droite » reste au même niveau.
 */
let sessionLv = state.lv

/* ---------- Démarrage ---------- */

export function start(custom = null) {
    const next = createRuler(custom, sessionLv)
    if (!custom) sessionLv = next.lv
    Object.assign(state, next)
}

/** Démarre un exercice de niveau 'facile' | 'moyen' | 'difficile' (choisi à l'écran des niveaux). */
export function startLevel(level) {
    sessionLv = RULER_LEVELS.includes(level) ? level : 'facile'
    start()
}

/** Démarre un exercice « mon exercice » (droite choisie par l'enfant). */
export const startCustom = (values) => start(values)

/**
 * Nouvelle droite : on reste sur le niveau de la session.
 * En mode « mon exercice », on garde la même droite (mêmes bornes, même
 * intervalle) avec une flèche placée ailleurs.
 */
export function newRuler() {
    if (state.custom && state.N > 1) {
        start({
            d: state.d,
            u: state.u,
            s: state.s,
            N: state.N,
            h: state.h,
            a: rnd(1, state.N - 1),
        })
        return
    }
    start()
}

export function restart() {
    state.direct = false
    state.i = 0
    state.entry = ''
    state.done = false
    state.log = []
    state.msg = null
}

/* ---------- Interactions ---------- */

/** Niveau retenu pour le barème des points ('facile' | 'moyen' | 'difficile' | 'perso'). */
const scoreLevel = () => (state.custom ? 'perso' : state.lv)

export function keyIn(key) {
    if (state.done) return
    if (key === '⌫') {
        state.entry = state.entry.slice(0, -1)
    } else if (key === ',') {
        if (state.entry && !state.entry.includes(',') && state.d > 0 && (state.direct || state.steps[state.i]?.k !== 'N')) {
            state.entry += ','
        }
    } else if (state.entry.length < MAX_ENTRY_LENGTH) {
        state.entry += key
    }
}

export function check() {
    if (state.done || !state.steps.length) return

    const current = state.steps[state.i]
    // Les espaces (séparateur de milliers, U+202F) sont ignorés : sans cela,
    // parseFloat('1 200') renverrait 1.
    const value = parseFloat(state.entry.replace(/\s/g, '').replace(',', '.'))
    if (isNaN(value)) {
        state.msg = { type: 'bad', text: 'Écris un nombre !' }
        return
    }

    if (state.direct) {
        if (matchesScaled(value, state.u, state.s + state.a * state.h)) {
            state.done = true
            // Félicitations : des confettis sautent pour la réussite.
            fireConfetti()
            const points = pointsForLevel(scoreLevel(), 'ruler')
            addScore(points)
            state.log.push('Réponse trouvée directement')
            state.entry = ''
            state.msg = { type: 'ok', icon: 'trophy', text: `Tu connaissais la bonne réponse ! ${pointsGain(points)}` }
        } else {
            state.direct = false
            state.entry = ''
            state.msg = { type: 'warn', text: 'Ce n’est pas ça. Reprenons la méthode pas à pas.' }
        }
        return
    }

    // Pas d'arrondi : 12,46 n'est pas 12,5 (seules les erreurs de flottants sont tolérées).
    const correct = current.k === 'N' ? value === current.a : matchesScaled(value, state.u, current.a)
    if (!correct) {
        state.msg = {
            type: 'warn',
            text: current.k === 'N'
                ? 'Recompte : on compte les espaces entre les traits, pas les traits.'
                : 'Pas tout à fait. Refais le calcul.',
        }
        return
    }

    const end = state.s + state.K * state.h
    const rf = (v) => formatRuler(v, state.u, state.d)
    state.log.push(current.k === 'N'
        ? `${current.a} intervalles`
        : current.k === 'D'
            ? `${rf(end)} − ${rf(state.s)} = ${rf(current.a)}`
            : current.k === 'h'
                ? `${rf(state.D)} ÷ ${state.K} = ${rf(current.a)}`
                : `${rf(current.a - state.h)} + ${rf(state.h)} = ${rf(current.a)}`)

    state.i++
    state.entry = ''
    state.hint = false
    state.msg = { type: 'ok', text: 'Correct !' }
    if (state.i >= state.steps.length) {
        state.done = true
        // Félicitations : des confettis sautent pour la réussite.
        fireConfetti()
        const points = pointsForLevel(scoreLevel(), 'ruler')
        addScore(points)
        state.msg = { type: 'ok', icon: 'trophy', text: `Tu as trouvé le bon nombre ! ${pointsGain(points)}` }
    }
}

export function showHint() {
    if (!state.steps.length) return
    state.hint = true
    state.msg = { type: 'hint', text: buildHint(state) }
}

export function toggleDirect() {
    if (state.done) return
    state.direct = !state.direct
    state.entry = ''
    state.msg = null
}

/* ---------- Exercices liés ---------- */

/** Retour de la soustraction : la distance est pré-remplie dans le cadre. */
export function resumeFromSubs() {
    // Saisie brute (sans séparateur de milliers), comme si l'enfant l'avait tapée au pavé.
    state.entry = formatRuler(state.D, state.u, state.d).replace(/\s/g, '')
    goTo('ruler')
}

/* ---------- Valeurs dérivées ---------- */

export const svg = () => buildSvg(state)
export const instruction = () => buildInstruction(state)
export const currentStep = () => (state.done ? 3 : { N: 0, D: 1, h: 2, t: 3 }[state.steps[state.i]?.k] ?? 0)
