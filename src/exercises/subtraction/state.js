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
    lv: 'cm1',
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

/* ---------- Démarrage ---------- */

/**
 * Niveau retenu pour la session : tiré UNE seule fois (à la première
 * ouverture de l'exercice) puis jamais changé, pour que « Nouvelle
 * soustraction » reste au même niveau.
 */
let sessionLv = null

export function start(custom = null) {
    state.dp = (custom && custom.dp) || 0
    state.ret = null
    state.custom = !!custom
    if (custom) {
        state.lv = String(custom.a).length <= 4 ? 'cm1' : 'cm2'
    } else {
        if (!sessionLv) sessionLv = Math.random() < 0.5 ? 'cm1' : 'cm2'
        state.lv = sessionLv
    }

    let a
    let b
    let cols

    if (custom) {
        a = custom.a
        b = custom.b
        cols = buildColumns(a, b, state.dp)
    } else {
        do {
            if (state.lv === 'cm1') {
                a = rnd(1000, 9999)
                b = rnd(100, a - 1)
            } else {
                a = rnd(10000, 999999)
                b = rnd(1000, a - 1)
            }
            cols = buildColumns(a, b, state.dp)
        } while (cols.filter(column => column.need).length < (state.lv === 'cm1' ? 1 : 2))
    }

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

/** Démarre un exercice de niveau 'cm1' | 'cm2' (choisi à l'écran des niveaux). */
export function startLevel(level) {
    sessionLv = level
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
            // Niveau retenu pour le barème des points ('cm1' | 'cm2' | 'perso').
            const points = pointsForLevel(state.custom ? 'perso' : state.lv)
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
