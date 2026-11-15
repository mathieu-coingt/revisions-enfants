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
    /** Les nombres à additionner : 2 (facile, moyen, perso) ou 3 (difficile). */
    nums: [],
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
 * Bornes de chaque niveau (`terms` = intervalle de chaque nombre, dans l'ordre) :
 * - facile    : 2 nombres à 2 chiffres, résultat < 100 (dizaines uniquement)
 * - moyen     : 2 nombres, centaines et milliers, résultat ≤ 9 999
 * - difficile : **3 nombres** (dizaines de mille + milliers + centaines),
 *               résultat ≤ 99 000, au moins 2 retenues
 */
export const LEVELS = {
    facile: { terms: [[10, 89], [10, 89]], max: 99, carries: 0 },
    moyen: { terms: [[1000, 9899], [100, 8999]], max: 9999, carries: 1 },
    difficile: { terms: [[10000, 89000], [1000, 49000], [100, 9999]], max: 99000, carries: 2 },
}

/**
 * Tire une addition du niveau demandé (résultat ≤ max, nombre minimal de
 * retenues) : renvoie la liste des nombres à additionner.
 */
export function drawAddition(level) {
    const bounds = LEVELS[level] || LEVELS.facile
    const minimums = bounds.terms.map(([min]) => min)
    for (let guard = 0; guard < 1000; guard++) {
        const nums = []
        let budget = bounds.max
        bounds.terms.forEach(([min, max], n) => {
            // On garde de quoi tirer le minimum des nombres suivants.
            const reserved = minimums.slice(n + 1).reduce((sum, value) => sum + value, 0)
            const value = rnd(min, Math.min(max, budget - reserved))
            nums.push(value)
            budget -= value
        })
        if (carriesCount(buildColumns(nums)) >= bounds.carries) return nums
    }
    return minimums
}

/* ---------- Démarrage ---------- */

/** Niveau de la session : « Nouvelle addition » le rejoue. */
let sessionLv = 'facile'

export function start(custom = null) {
    state.custom = !!custom
    state.lv = sessionLv
    const nums = custom || drawAddition(sessionLv)
    const cols = buildColumns(nums)
    Object.assign(state, {
        nums, cols,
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
export const startCustom = ({ a, b }) => start([a, b])

/** Tire un nombre ayant `digits` chiffres. */
const withDigits = (digits) => rnd(digits === 1 ? 1 : 10 ** (digits - 1), 10 ** digits - 1)

/**
 * Nouvelle addition : même niveau de session. En mode personnalisé, on garde
 * la forme du calcul (même nombre de chiffres pour chaque nombre).
 */
export function newAddition() {
    if (state.custom) {
        start(state.nums.map(value => withDigits(String(value).length)))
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

/** Règle de la retenue, rappelée dans les messages (la retenue de 2 n'existe qu'à 3 nombres). */
const carryRule = () => (state.nums.length > 2
    ? 'On retient le chiffre des dizaines : 1 de 10 à 19, 2 à partir de 20.'
    : 'On retient 1 seulement quand on trouve 10 ou plus.')

/**
 * Réponse à « Faut-il retenir ? » : la retenue annoncée (0, 1 ou 2).
 * Un booléen est accepté (oui = 1, non = 0).
 */
export function choice(answer) {
    if (state.ph !== 'c' || state.done) return
    const column = state.cols[state.j]
    const carry = answer === true ? 1 : answer === false ? 0 : Number(answer)
    if (carry !== column.carry) {
        state.msg = { type: 'warn', text: `Regarde le résultat : ${column.sum}. ${carryRule()}` }
        return
    }
    const tens = column.carry === 1 ? '1 dizaine' : `${column.carry} dizaines`
    state.msg = {
        type: 'ok',
        text: column.carry
            ? `Oui : ${column.sum}, c’est ${tens} et ${column.r} unités. On retient ${column.carry} dans la colonne des ${COLUMN_NAMES[state.j + 1]}.`
            : `Exact : ${column.sum} est plus petit que 10, pas de retenue.`,
    }
    advance()
}

/** Retenues proposées à l'enfant : 0 et 1, plus 2 quand il y a 3 nombres. */
export const carryOptions = () => (state.nums.length > 2 ? [0, 1, 2] : [0, 1])

export function showHint() {
    if (state.done) return
    const column = state.cols[state.j]
    state.msg = {
        type: 'hint',
        text: state.ph === 'c'
            ? (state.nums.length > 2
                ? 'On retient le chiffre des dizaines du résultat de la colonne : 1 de 10 à 19, 2 à partir de 20.'
                : 'On retient 1 quand le résultat de la colonne fait 10 ou plus.')
            : column.extra
                ? 'La retenue descend seule dans la nouvelle colonne : recopie-la.'
                : `Calcule ${columnExpression(column)}. Si tu trouves 10 ou plus, écris seulement le chiffre des unités.`,
    }
}

/* ---------- Valeurs dérivées ---------- */

export const paper = () => buildPaper(state)
export const instruction = () => buildInstruction(state)
