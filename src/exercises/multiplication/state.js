import { reactive } from 'vue'
import { addScore } from '../../stores/app'
import { fireConfetti } from '../../lib/confetti'
import { pointsForLevel, pointsGain } from '../../lib/score'
import { rnd } from '../../lib/random'
import { columnExpression } from '../addition/logic'
import {
    buildInstruction, buildLines, buildPaper, buildSumColumns, cellExpression,
    COLUMN_NAMES, productLength,
} from './logic'

/**
 * État de l'exercice « multiplication posée » + actions.
 * L'état vit dans le module pour survivre aux changements de vue.
 *
 * Deux phases :
 * - 'm' : les produits partiels, une ligne par chiffre du multiplicateur,
 *         case par case de droite à gauche (le 0 du décalage, chaque chiffre,
 *         puis la dernière retenue) ;
 * - 's' : l'addition des lignes, colonne par colonne (sautée s'il n'y a
 *         qu'une ligne, ex. niveau Facile).
 */
export const state = reactive({
    /** 'facile' | 'moyen' | 'difficile' */
    lv: 'facile',
    a: 0,
    b: 0,
    /** Colonnes du résultat (chiffres de a × b). */
    L: 0,
    lines: [],
    sumCols: [],
    /** Phase : 'm' (multiplier) | 's' (additionner les lignes). */
    ph: 'm',
    /** Ligne et case en cours (phase 'm'). */
    li: 0,
    k: 0,
    /** Colonne en cours de l'addition (phase 's'). */
    sj: 0,
    /** Chiffres écrits dans le résultat de l'addition. */
    res: [],
    entry: '',
    done: false,
    msg: null,
    custom: false,
    /** Les points ne sont attribués qu'une fois par multiplication (même après « Recommencer »). */
    scored: false,
})

/**
 * Bornes de chaque niveau (`a` = nombre du haut, `b` = multiplicateur) :
 * - facile    : des dizaines (10..99) multipliées par des unités (2..9) ;
 * - moyen     : des centaines (100..999) multipliées par des dizaines (11..99) ;
 * - difficile : des milliers (1 000..9 999) multipliés par des centaines (101..999).
 * Le multiplicateur n'a jamais de chiffre 0 (une ligne de zéros n'apprend rien)
 * ni de 1 aux unités au niveau facile (trop simple).
 */
export const LEVELS = {
    facile: { a: [10, 99], b: [2, 9] },
    moyen: { a: [100, 999], b: [11, 99] },
    difficile: { a: [1000, 9999], b: [101, 999] },
}

/** Le multiplicateur ne contient pas de 0. */
const withoutZero = (value) => !String(value).includes('0')

/** Tire une multiplication du niveau demandé : `{ a, b }`. */
export function drawMultiplication(level) {
    const bounds = LEVELS[level] || LEVELS.facile
    for (let guard = 0; guard < 1000; guard++) {
        const a = rnd(...bounds.a)
        const b = rnd(...bounds.b)
        // Un nombre du haut terminé par 0 rend la 1re colonne triviale.
        if (withoutZero(b) && a % 10 !== 0) return { a, b }
    }
    return { a: bounds.a[0] + 1, b: bounds.b[1] }
}

/* ---------- Démarrage ---------- */

/** Niveau de la session : « Nouvelle multiplication » le rejoue. */
let sessionLv = 'facile'

export function start(custom = null) {
    state.custom = !!custom
    state.lv = sessionLv
    const { a, b } = custom || drawMultiplication(sessionLv)
    const lines = buildLines(a, b)
    Object.assign(state, {
        a, b, lines,
        sumCols: buildSumColumns(lines),
        L: productLength(a, b),
        ph: 'm', li: 0, k: 0, sj: 0,
        res: [],
        entry: '',
        done: false,
        msg: null,
        scored: false,
    })
}

/** Démarre une multiplication de niveau 'facile' | 'moyen' | 'difficile'. */
export function startLevel(level) {
    sessionLv = LEVELS[level] ? level : 'facile'
    start()
}

/** Démarre une multiplication « mode personnalisé » (nombres choisis par l'enfant). */
export const startCustom = ({ a, b }) => start({ a, b })

/** Tire un nombre ayant `digits` chiffres. */
const withDigits = (digits) => rnd(digits === 1 ? 2 : 10 ** (digits - 1), 10 ** digits - 1)

/**
 * Nouvelle multiplication : même niveau de session. En mode personnalisé,
 * on garde la forme du calcul (même nombre de chiffres pour chaque nombre).
 */
export function newMultiplication() {
    if (state.custom) {
        start({ a: withDigits(String(state.a).length), b: withDigits(String(state.b).length) })
        return
    }
    start()
}

export function restart() {
    Object.assign(state, { ph: 'm', li: 0, k: 0, sj: 0, res: [], entry: '', done: false, msg: null })
}

/* ---------- Interactions ---------- */

/** Le pavé remplace l'entrée : un seul chiffre par case. */
export function keyIn(key) {
    if (state.done) return
    state.entry = key === '⌫' ? '' : key
}

function finish() {
    state.done = true
    state.entry = ''
    fireConfetti()
    if (state.scored) {
        state.msg = { type: 'ok', text: 'La multiplication est terminée !' }
        return
    }
    state.scored = true
    const points = pointsForLevel(state.custom ? 'perso' : state.lv, 'mul')
    addScore(points)
    state.msg = { type: 'ok', icon: 'trophy', text: `La multiplication est terminée ! ${pointsGain(points)}` }
}

/** Passe à la case suivante (ligne suivante, addition ou fin). */
function nextCell() {
    state.entry = ''
    state.k++
    if (state.k < state.lines[state.li].cells.length) return
    state.li++
    state.k = 0
    if (state.li < state.lines.length) return
    if (state.sumCols.length) {
        state.ph = 's'
        state.sj = 0
    } else {
        finish()
    }
}

/** Passe à la colonne suivante de l'addition (ou termine). */
function nextColumn() {
    state.entry = ''
    state.sj++
    if (state.sj >= state.sumCols.length) finish()
}

function checkCell() {
    const cell = state.lines[state.li].cells[state.k]
    if (Number(state.entry) !== cell.value) {
        state.msg = {
            type: 'warn',
            text: cell.kind === 'zero'
                ? 'Pas tout à fait. La ligne est décalée : on écrit un 0.'
                : cell.kind === 'carry'
                    ? 'Pas tout à fait. Recopie la dernière retenue.'
                    : `Pas tout à fait. Calcule ${cellExpression(cell)}`
                        + (cell.product >= 10 ? ' : écris seulement le chiffre des unités.' : '.'),
        }
        return
    }
    state.msg = {
        type: 'ok',
        text: cell.kind === 'mul' && cell.carry
            ? `Correct ! ${cellExpression(cell)} = ${cell.product} : on écrit ${cell.value} et on retient ${cell.carry}.`
            : cell.kind === 'mul'
                ? `Correct ! ${cellExpression(cell)} = ${cell.product}.`
                : 'Correct !',
    }
    nextCell()
}

function checkColumn() {
    const col = state.sumCols[state.sj]
    if (Number(state.entry) !== col.r) {
        state.msg = {
            type: 'warn',
            text: col.extra
                ? 'Pas tout à fait. Recopie la retenue.'
                : `Pas tout à fait. Calcule ${columnExpression(col)}`
                    + (col.sum >= 10 ? ' : écris seulement le chiffre des unités.' : '.'),
        }
        return
    }
    state.res.push(col.r)
    state.msg = {
        type: 'ok',
        text: col.carry
            ? `Correct ! ${col.sum} : on écrit ${col.r} et on retient ${col.carry} dans la colonne des ${COLUMN_NAMES[state.sj + 1]}.`
            : 'Correct !',
    }
    nextColumn()
}

export function check() {
    if (state.done) return
    if (state.entry === '') {
        state.msg = { type: 'bad', text: 'Écris un chiffre !' }
        return
    }
    if (state.ph === 'm') checkCell()
    else checkColumn()
}

export function showHint() {
    if (state.done) return
    if (state.ph === 's') {
        const col = state.sumCols[state.sj]
        state.msg = {
            type: 'hint',
            text: col.extra
                ? 'La retenue descend seule dans la nouvelle colonne : recopie-la.'
                : `Additionne les chiffres de la colonne : ${columnExpression(col)}. Si tu trouves 10 ou plus, écris seulement le chiffre des unités.`,
        }
        return
    }
    const cell = state.lines[state.li].cells[state.k]
    state.msg = {
        type: 'hint',
        text: cell.kind === 'zero'
            ? 'Quand on multiplie par les dizaines (ou les centaines), on décale la ligne en écrivant des 0 à droite.'
            : cell.kind === 'carry'
                ? 'La dernière retenue s’écrit à gauche de la ligne : recopie-la.'
                : `Calcule ${cellExpression(cell)} avec ta table de ${cell.digit}. Si tu trouves 10 ou plus, écris le chiffre des unités et retiens les dizaines.`,
    }
}

/* ---------- Valeurs dérivées ---------- */

export const paper = () => buildPaper(state)
export const instruction = () => buildInstruction(state)
