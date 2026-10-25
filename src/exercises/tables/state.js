import { reactive } from 'vue'
import { addScore } from '../../stores/app'
import { pointsGain } from '../../lib/score'
import { fireConfetti } from '../../lib/confetti'
import {
    AUTO_ADVANCE_MS,
    BAD,
    GOAL,
    GOOD,
    LEVELS,
    PASS_PENALTY,
    SELECTABLE_TABLES,
    applyDelta,
    durationFor,
    pickQuestion,
    pointsFor,
    scoreAfter,
} from './logic'

/**
 * État de l'exercice « tables de multiplication » (jeu chronométré) + actions.
 *
 * L'état vit dans le module (et non dans le composant) pour survivre aux
 * changements de vue. Les timers (chrono, auto-advance) sont également
 * gérés ici : ils sont arrêtés dès que la partie se termine ou est abandonnée.
 */
export const state = reactive({
    /** 'idle' | 'play' | 'over' */
    phase: 'idle',
    /** Niveau choisi : 'facile' | 'moyen' | 'difficile' */
    level: 'facile',
    /** 'all' (toutes les tables) | 'one' (une seule table) */
    mode: 'all',
    /** Table choisie quand `mode === 'one'`. */
    table: null,
    /** Multiplication en cours : { a, b, product, key }. */
    question: null,
    /** Saisie courante. */
    entry: '',
    /** Mauvaises réponses déjà données pour la multiplication en cours. */
    mistakes: [],
    /**
     * Saisies de la multiplication en cours, dans l'ordre : `{ value, status }`
     * avec `status` = 'correct' (succès) | 'wrong' (erreur).
     * La dernière saisie d'une multiplication journalisée est toujours
     * 'correct' ou 'skipped' (voir `logCurrent`).
     */
    attempts: [],
    /** Points de la partie (objectif : GOAL). */
    runScore: 0,
    /** Journal des multiplications proposées (récapitulatif final). */
    results: [],
    /** Temps restant (secondes). */
    remaining: 0,
    /** Message de retour. */
    msg: null,
    /** La partie a-t-elle été réussie (objectif atteint) ? */
    won: false,
    /** Les points du barème global ont-ils déjà été crédités ? */
    scored: false,
    /** Incrémenté pour rejouer l'animation « bounce » (correct / erreur). */
    anim: 0,
    /** L'animation « bounce » doit être jouée sur la réponse saisie. */
    bounce: false,
    /** La multiplication en cours a-t-elle déjà été journalisée ? */
    logged: false,
    /** Saisie verrouillée (auto-advance après une bonne réponse). */
    locked: false,
    /** Résultat de la dernière validation : 'ok' (vert) | 'bad' (rouge) | null. */
    lastResult: null,
})

/** Timer du chrono (setInterval). */
let timer = null

/** Timer de l'auto-advance après une bonne réponse (setTimeout). */
let advanceTimer = null

/* ---------- Timers ---------- */

const clearTimers = () => {
    if (timer) {
        clearInterval(timer)
        timer = null
    }
    if (advanceTimer) {
        clearTimeout(advanceTimer)
        advanceTimer = null
    }
}

const startTimer = () => {
    if (timer) clearInterval(timer)
    timer = setInterval(() => {
        if (state.phase !== 'play') return
        state.remaining -= 1
        if (state.remaining <= 0) {
            state.remaining = 0
            endRun()
        }
    }, 1000)
}

/* ---------- Démarrage ---------- */

/**
 * Démarre une partie.
 * @param {string} level    'facile' | 'moyen' | 'difficile'
 * @param {object} setup    { mode: 'all'|'one', table: number|null }
 */
export function startLevel(level, setup = {}) {
    clearTimers()

    state.level = LEVELS[level] ? level : 'facile'
    state.mode = setup.mode === 'one' ? 'one' : 'all'
    // Seules les tables proposées à l'écran de préparation (2..9) sont
    // acceptées ici ; la table de 10 n'existe qu'en mode « toutes les tables ».
    state.table = state.mode === 'one'
        ? (SELECTABLE_TABLES.includes(Number(setup.table)) ? Number(setup.table) : 2)
        : null
    state.phase = 'play'
    state.won = false
    state.scored = false
    state.results = []
    state.runScore = 0
    state.entry = ''
    state.mistakes = []
    state.attempts = []
    state.msg = null
    state.remaining = durationFor(state.level)
    state.lastResult = null

    nextQuestion()
    startTimer()
}

/** Nouvelle partie avec le même niveau et les mêmes tables. */
export const newGame = () => startLevel(state.level, { mode: state.mode, table: state.table })

/** Remet la partie à zéro (même configuration). */
export const restart = newGame

/**
 * Partie abandonnée (l'enfant a quitté l'exercice) : on arrête tout et on
 * efface la partie en cours — elle ne peut pas être reprise.
 */
export function abandon() {
    clearTimers()
    state.phase = 'idle'
    state.question = null
    state.entry = ''
    state.mistakes = []
    state.attempts = []
    state.results = []
    state.runScore = 0
    state.remaining = 0
    state.msg = null
    state.won = false
    state.scored = false
    state.logged = false
    state.locked = false
    state.lastResult = null
}

/* ---------- Déroulement ---------- */

/** Passe à la multiplication suivante. */
function nextQuestion() {
    state.question = pickQuestion({ mode: state.mode, table: state.table }, state.question)
    state.entry = ''
    state.mistakes = []
    state.attempts = []
    state.msg = null
    state.logged = false
    state.locked = false
    state.bounce = false
    state.anim++
    state.lastResult = null
}

/**
 * Journalise la multiplication en cours.
 *
 * La ligne conserve **toutes les saisies** dans l'ordre (erreurs comprises).
 * Une ligne se termine toujours par un succès ou un passage :
 * - `status = 'correct'` : la dernière saisie est la bonne réponse ;
 * - `status = 'skipped'` : la multiplication a été passée (on ajoute la
 *   saisie « passée » à la suite des erreurs éventuellement commises).
 */
const logCurrent = (status) => {
    if (!state.question || state.logged) return
    state.logged = true
    const attempts = state.attempts.map((a) => ({ ...a }))
    if (status === 'skipped') attempts.push({ value: null, status: 'skipped' })
    state.results.push({
        a: state.question.a,
        b: state.question.b,
        product: state.question.product,
        attempts,
    })
}

/** Termine la partie (temps écoulé ou objectif atteint). */
export function endRun(won = state.runScore >= GOAL) {
    clearTimers()

    if (state.phase === 'play' && state.question) {
        // La multiplication en cours est comptabilisée : elle n'a pas été
        // réussie → la ligne se termine par un passage (les erreurs déjà
        // commises restent visibles dans la ligne).
        logCurrent('skipped')
    }

    state.phase = 'over'
    state.won = won
    state.entry = ''
    state.mistakes = []

    if (won) {
        const points = pointsFor(state.level)
        // Félicitations : des confettis sautent pour la victoire.
        fireConfetti()
        if (!state.scored) {
            addScore(points)
            state.scored = true
        }
        // Le bloc de statut montre le gain ; le verdict (« Bravo ! Objectif
        // atteint ! ») est affiché juste au-dessus, dans son propre bloc.
        state.msg = { type: 'ok', icon: 'trophy', text: pointsGain(points) }
    } else {
        state.msg = { type: 'warn', text: `Le temps est écoulé : ${state.runScore} points sur ${GOAL}.` }
    }
}

/* ---------- Interactions ---------- */

/** Saisie d'un chiffre / retour arrière. */
export function keyIn(key) {
    if (state.phase !== 'play' || state.locked) return
    if (key === '⌫') {
        state.entry = state.entry.slice(0, -1)
        state.lastResult = null
        return
    }
    if (state.entry.length >= 3) return
    state.entry += key
    // L'enfant recommence sa saisie → la case revient à l'état neutre.
    state.lastResult = null
}

/** Valide la réponse saisie. */
export function submit() {
    if (state.phase !== 'play' || state.locked || !state.question) return

    const raw = state.entry.trim()
    if (raw === '') {
        state.msg = { type: 'bad', text: 'Écris un nombre !' }
        return
    }

    const value = Number(raw)
    if (!Number.isFinite(value)) {
        state.msg = { type: 'bad', text: 'Écris un nombre !' }
        return
    }

    if (value === state.question.product) {
        // Bonne réponse : +10 points, la bonne réponse s'affiche avec un
        // « bounce » puis la multiplication suivante arrive toute seule.
        state.runScore = scoreAfter(state.runScore, true)
        // La saisie est journalisée : la ligne se termine en succès.
        state.attempts.push({ value, status: 'correct' })
        logCurrent('correct')
        state.entry = String(value)
        state.mistakes = []
        state.locked = true
        state.bounce = true
        state.anim++
        state.lastResult = 'ok'
        state.msg = { type: 'ok', text: `Correct ! +${GOOD} points.` }

        if (advanceTimer) clearTimeout(advanceTimer)
        advanceTimer = setTimeout(() => {
            advanceTimer = null
            if (state.phase !== 'play') return
            if (state.runScore >= GOAL) {
                endRun(true)
                return
            }
            nextQuestion()
        }, AUTO_ADVANCE_MS)
        return
    }

    // Mauvaise réponse : -5 points, la réponse est mémorisée (en rouge) pour
    // éviter de la ressaisir, le champ est vidé et l'enfant peut réessayer.
    state.runScore = scoreAfter(state.runScore, false)
    state.mistakes.push(value)
    state.attempts.push({ value, status: 'wrong' })
    state.entry = ''
    state.bounce = true
    state.anim++
    state.lastResult = 'bad'
    state.msg = { type: 'warn', text: `Pas tout à fait : ${BAD} points. Réessaie !` }
}

/** Passe la multiplication proposée (pénalité : PASS_PENALTY points). */
export function pass() {
    if (state.phase !== 'play' || !state.question) return
    logCurrent('skipped')
    state.runScore = applyDelta(state.runScore, PASS_PENALTY)
    // Le bloc de statut repart de la consigne : la multiplication suivante
    // démarre sur un écran neutre (le coût du passage est déjà indiqué sur
    // le bouton « Passer » et visible sur la barre de points).
    nextQuestion()
}

/* ---------- Valeurs dérivées ---------- */

/** Libellé du niveau courant ('Facile' | 'Moyen' | 'Difficile'). */
export const levelLabel = () => LEVELS[state.level]?.label ?? LEVELS.facile.label

/** Multiplication affichée (« 7 × 8 = 42 »). */
export const questionLabel = () => (state.question ? `${state.question.a} × ${state.question.b}` : '')
