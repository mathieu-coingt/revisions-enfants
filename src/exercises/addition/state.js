import { reactive } from 'vue'
import { addScore } from '../../stores/app'
import { fireConfetti } from '../../lib/confetti'
import { pointsForLevel, pointsGain } from '../../lib/score'
import { rnd } from '../../lib/random'
import { asksCarry, buildColumns, buildInstruction, buildPaper, carriesCount, columnExpression, COLUMN_NAMES } from './logic'

/**
 * État de l'exercice « addition posée » + actions.
 * L'état vit dans le module pour survivre aux changements de vue.
 *
 * Chaque colonne se joue en 2 temps : l'enfant écrit le chiffre (phase 'r'),
 * puis dit s'il faut retenir 1 (phase 'c', sautée quand elle est évidente).
 */
export const state = reactive({
    /** 'facile' | 'moyen' | 'difficile' */
    lv: 'facile',
    a: 0,
    b: 0,
    L: 0,
    cols: [],
    j: 0,
    ph: 'r',
    entry: '',
    res: [],
    done: false,
    msg: null,
    custom: false,
    /** Les points ne sont attribués qu'une fois par addition (même après « Recommencer »). */
    scored: false,
})

/**
 * Bornes de chaque niveau :
 * - facile    : nombres à 2 chiffres, résultat < 100 (dizaines uniquement)
 * - moyen     : centaines et milliers, résultat ≤ 9 999
 * - difficile : jusqu'à 99 000 (résultat compris)
 */
export const LEVELS = {
    facile: { a: [10, 89], b: [10, 89], max: 99, carries: 0 },
    moyen: { a: [1000, 9899], b: [100, 8999], max: 9999, carries: 1 },
    difficile: { a: [10000, 98000], b: [1000, 89000], max: 99000, carries: 2 },
}

/** Tire une addition du niveau demandé (résultat ≤ max, nombre minimal de retenues). */
export function drawAddition(level) {
    const bounds = LEVELS[level] || LEVELS.facile
    for (let guard = 0; guard < 1000; guard++) {
        const a = rnd(bounds.a[0], Math.min(bounds.a[1], bounds.max - bounds.b[0]))
        const b = rnd(bounds.b[0], Math.min(bounds.b[1], bounds.max - a))
        if (carriesCount(buildColumns(a, b)) >= bounds.carries) return { a, b }
    }
    return { a: bounds.a[0], b: bounds.b[0] }
}

/* ---------- Démarrage ---------- */

/** Niveau de la session : « Nouvelle addition » le rejoue. */
let sessionLv = 'facile'

export function start(custom = null) {
    state.custom = !!custom
    state.lv = sessionLv
    const { a, b } = custom || drawAddition(sessionLv)
    const cols = buildColumns(a, b)
    Object.assign(state, {
        a, b, cols,
        L: cols.length,
        j: 0,
        ph: 'r',
        entry: '',
        res: [],
        done: false,
        msg: null,
        scored: false,
    })
}

/** Démarre une addition de niveau 'facile' | 'moyen' | 'difficile'. */
export function startLevel(level) {
    sessionLv = LEVELS[level] ? level : 'facile'
    start()
}

/** Démarre une addition « mode personnalisé » (nombres choisis par l'enfant). */
export const startCustom = ({ a, b }) => start({ a, b })

/** Tire un nombre ayant `digits` chiffres. */
const withDigits = (digits) => rnd(digits === 1 ? 1 : 10 ** (digits - 1), 10 ** digits - 1)

/**
 * Nouvelle addition : même niveau de session. En mode personnalisé, on garde
 * la forme du calcul (même nombre de chiffres pour chaque nombre).
 */
export function newAddition() {
    if (state.custom) {
        start({ a: withDigits(String(state.a).length), b: withDigits(String(state.b).length) })
        return
    }
    start()
}

export function restart() {
    Object.assign(state, { j: 0, ph: 'r', entry: '', res: [], done: false, msg: null })
}

/* ---------- Interactions ---------- */

/** Le pavé remplace l'entrée : un seul chiffre par colonne. */
export function keyIn(key) {
    if (state.ph !== 'r' || state.done) return
    state.entry = key === '⌫' ? '' : key
}

/** Passe à la colonne suivante (ou termine l'addition). */
function advance() {
    state.j++
    state.entry = ''
    state.ph = 'r'
    if (state.j >= state.L) finish()
}

function finish() {
    state.done = true
    fireConfetti()
    if (state.scored) {
        state.msg = { type: 'ok', text: 'L’addition est terminée !' }
        return
    }
    state.scored = true
    const points = pointsForLevel(state.custom ? 'perso' : state.lv, 'add')
    addScore(points)
    state.msg = { type: 'ok', icon: 'trophy', text: `L’addition est terminée ! ${pointsGain(points)}` }
}

export function check() {
    if (state.ph !== 'r' || state.done) return
    if (state.entry === '') {
        state.msg = { type: 'bad', text: 'Écris un chiffre !' }
        return
    }

    const column = state.cols[state.j]
    if (Number(state.entry) !== column.r) {
        state.msg = {
            type: 'warn',
            text: column.extra
                ? 'Pas tout à fait. Recopie la retenue.'
                : `Pas tout à fait. Calcule ${columnExpression(column)}`
                    + (column.sum >= 10 ? ' : écris seulement le chiffre des unités.' : '.'),
        }
        return
    }

    state.res.push(column.r)
    state.msg = { type: 'ok', text: 'Correct !' }
    if (asksCarry(column)) {
        state.ph = 'c'
        state.entry = ''
    } else {
        advance()
    }
}

/** Réponse à « Faut-il retenir 1 ? ». */
export function choice(yes) {
    if (state.ph !== 'c' || state.done) return
    const column = state.cols[state.j]
    if (yes !== (column.carry === 1)) {
        state.msg = { type: 'warn', text: `Regarde le résultat : ${column.sum}. On retient 1 seulement quand on trouve 10 ou plus.` }
        return
    }
    state.msg = {
        type: 'ok',
        text: column.carry
            ? `Oui : ${column.sum}, c’est 1 dizaine et ${column.r} unités. On retient 1 dans la colonne des ${COLUMN_NAMES[state.j + 1]}.`
            : `Exact : ${column.sum} est plus petit que 10, pas de retenue.`,
    }
    advance()
}

export function showHint() {
    if (state.done) return
    const column = state.cols[state.j]
    state.msg = {
        type: 'hint',
        text: state.ph === 'c'
            ? 'On retient 1 quand le résultat de la colonne fait 10 ou plus.'
            : column.extra
                ? 'La retenue descend seule dans la nouvelle colonne : recopie-la.'
                : `Calcule ${columnExpression(column)}. Si tu trouves 10 ou plus, écris seulement le chiffre des unités.`,
    }
}

/* ---------- Valeurs dérivées ---------- */

export const paper = () => buildPaper(state)
export const instruction = () => buildInstruction(state)
