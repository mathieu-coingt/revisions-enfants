import { reactive } from 'vue'
import { addScore, goTo } from '../../stores/app'
import { fireConfetti } from '../../lib/confetti'
import { pointsForLevel, pointsGain } from '../../lib/score'
import { rnd } from '../../lib/random'
import { buildColumns, buildInstruction, buildPaper, columnPhase } from './logic'

/**
 * État de l'exercice « soustraction posée » + actions.
 * L'état vit dans le module pour survivre aux changements de vue.
 */
export const state = reactive({
    /** 'facile' | 'moyen' | 'difficile' */
    lv: 'facile',
    a: 0,
    b: 0,
    L: 0,
    cols: [],
    resLen: 0,
    j: 0,
    ph: 'c',
    entry: '',
    res: [],
    done: false,
    msg: null,
    hint: false,
    dp: 0,
    custom: false,
    /** Exercice d'origine quand la soustraction est ouverte depuis un autre exercice. */
    ret: null,
})

/**
 * Bornes de chaque niveau (mêmes niveaux que les additions posées) :
 * - facile    : nombres à 2 chiffres (dizaines uniquement), sans retenue
 * - moyen     : centaines et milliers (≤ 9 999), au moins 1 retenue
 * - difficile : jusqu'à 99 000, au moins 2 retenues
 */
export const LEVELS = {
    facile: { a: [20, 99], b: [10, 98], borrows: 0, exact: true },
    moyen: { a: [1000, 9999], b: [100, 9998], borrows: 1 },
    difficile: { a: [10000, 99000], b: [1000, 98999], borrows: 2 },
}

/** Nombre de colonnes où il faut emprunter (retenue). */
const borrowsCount = (cols) => cols.filter(column => column.need).length

/** Tire une soustraction du niveau demandé (b < a, nombre de retenues voulu). */
export function drawSubtraction(level) {
    const bounds = LEVELS[level] || LEVELS.facile
    for (let guard = 0; guard < 1000; guard++) {
        const a = rnd(bounds.a[0], bounds.a[1])
        const b = rnd(bounds.b[0], Math.min(bounds.b[1], a - 1))
        const borrows = borrowsCount(buildColumns(a, b, 0))
        if (bounds.exact ? borrows === bounds.borrows : borrows >= bounds.borrows) return { a, b }
    }
    return { a: bounds.a[1], b: bounds.b[0] }
}

/* ---------- Démarrage ---------- */

/** Niveau de la session : « Nouvelle soustraction » le rejoue. */
let sessionLv = 'facile'

export function start(custom = null) {
    state.dp = (custom && custom.dp) || 0
    state.ret = null
    state.custom = !!custom
    state.lv = sessionLv

    const { a, b } = custom || drawSubtraction(sessionLv)
    const cols = buildColumns(a, b, state.dp)

    Object.assign(state, {
        a, b, cols,
        L: cols.length,
        resLen: Math.max(String(a - b).length, state.dp + 1),
        j: 0,
        entry: '',
        res: [],
        done: false,
        msg: null,
        hint: false,
    })
    state.ph = columnPhase(state.cols, 0)
}

/** Démarre une soustraction de niveau 'facile' | 'moyen' | 'difficile'. */
export function startLevel(level) {
    sessionLv = LEVELS[level] ? level : 'facile'
    start()
}

/** Démarre un exercice « mon exercice » (nombres choisis par l'enfant). */
export const startCustom = ({ a, b }) => start({ a, b })

/**
 * Nouvelle soustraction : on reste sur le niveau de la session.
 * En mode « mon exercice », on garde la forme du calcul (même nombre de
 * chiffres pour le nombre du haut).
 */
export function newSubtraction() {
    if (state.custom && !state.ret) {
        const digits = Math.max(2, String(state.a).length)
        const a = rnd(Math.pow(10, digits - 1), Math.pow(10, digits) - 1)
        start({ a, b: rnd(1, a - 1), dp: state.dp })
        return
    }
    start()
}

/** Ouvre la soustraction imposée par un autre exercice (division / droite). */
export function startTask(task) {
    start({ a: task.a, b: task.b, dp: task.dp })
    state.ret = task.source
    goTo('subs')
}

export function restart() {
    state.j = 0
    state.entry = ''
    state.res = []
    state.done = false
    state.msg = null
    state.ph = columnPhase(state.cols, 0)
}

/* ---------- Interactions ---------- */

export function keyIn(key) {
    if (state.ph !== 'r' || state.done) return
    state.entry = key === '⌫' ? '' : key
}

export function choice(yes) {
    if (state.ph !== 'c' || state.done) return
    const column = state.cols[state.j]
    if (yes === !column.need) {
        state.ph = 'r'
        state.entry = ''
        state.msg = {
            type: 'ok',
            text: column.need
                ? `${column.t} est plus petit que ${column.sub} : on ajoute 10, ça fait ${column.tp}. On retiendra 1 dans la colonne suivante.`
                : 'Oui, c’est possible.',
        }
    } else {
        state.msg = { type: 'warn', text: `Compare ${column.t} et ${column.sub} : lequel est le plus grand ? Pour retirer un nombre, il faut en avoir assez.` }
    }
}

export function check() {
    if (state.ph !== 'r' || state.done) return
    if (state.entry === '') {
        state.msg = { type: 'bad', text: 'Écris un chiffre !' }
        return
    }

    const column = state.cols[state.j]
    if (parseInt(state.entry, 10) !== column.r) {
        state.msg = { type: 'warn', text: `Pas tout à fait. Calcule ${column.tp} − ${column.sub}.` }
        return
    }

    state.res.push(column.r)
    state.j++
    state.entry = ''
    state.hint = false
    state.msg = {
        type: 'ok',
        text: column.need
            ? 'Correct ! N’oublie pas la retenue : 1 de plus au chiffre du dessous, colonne suivante.'
            : 'Correct !',
    }

    if (state.j >= state.resLen) {
        state.done = true
        // Félicitations : des confettis sautent pour la réussite — sauf si la
        // soustraction est une étape d'un autre exercice (division, droite
        // graduée) : c'est alors cet exercice-là qui fêtera la victoire.
        if (!state.ret) fireConfetti()
        if (state.ret) {
            // Exercice ouvert depuis un autre exercice : aucun point, aucun gain annoncé.
            state.msg = { type: 'ok', text: 'La soustraction est terminée !' }
        } else {
            // Niveau retenu pour le barème des points ('facile' | 'moyen' | 'difficile' | 'perso').
            const points = pointsForLevel(state.custom ? 'perso' : state.lv, 'subs')
            addScore(points)
            state.msg = { type: 'ok', icon: 'trophy', text: `La soustraction est terminée ! ${pointsGain(points)}` }
        }
    } else {
        state.ph = columnPhase(state.cols, state.j)
    }
}

export function showHint() {
    const column = state.cols[state.j]
    state.msg = { type: 'hint', text: `Calcule ${column.tp} − ${column.sub}. Tu peux compter à partir de ${column.sub} jusqu’à ${column.tp}.` }
}

/* ---------- Valeurs dérivées ---------- */

export const paper = () => buildPaper(state)
export const instruction = () => buildInstruction(state)
