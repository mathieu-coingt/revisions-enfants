import { formatNum } from '../../lib/format'
import { buildColumns, columnExpression, isCopyColumn } from '../addition/logic'

/** Noms des colonnes, de l'unité vers la gauche. */
export const COLUMN_NAMES = [
    'unités', 'dizaines', 'centaines',
    'unités de mille', 'dizaines de mille', 'centaines de mille',
    'millions', 'dizaines de millions',
]

/** Nom du rang d'un chiffre du multiplicateur (« unités », « dizaines »…). */
export const rankName = (position) => COLUMN_NAMES[position]

/** Chiffres d'un nombre, de l'unité vers la gauche. */
export const digitsOf = (value) => String(value).split('').reverse().map(Number)

/**
 * Prépare les lignes de produits partiels de `a × b`.
 *
 * Une ligne par chiffre **non nul** du multiplicateur (un chiffre 0 donne une
 * ligne de zéros : on la saute, le décalage de la ligne suivante suffit).
 * Chaque ligne est une suite de cases à écrire, de droite à gauche :
 * - `zero`  : le 0 du décalage (la ligne des dizaines commence par un 0…) ;
 * - `mul`   : chiffre des unités de `haut × chiffre + retenue` ;
 * - `carry` : la dernière retenue, recopiée à gauche de la ligne.
 * `pos` est la colonne de la case (0 = unités).
 */
export function buildLines(a, b) {
    const top = digitsOf(a)
    const lines = []
    digitsOf(b).forEach((digit, rank) => {
        if (digit === 0) return
        const cells = []
        for (let pos = 0; pos < rank; pos++) cells.push({ kind: 'zero', pos, value: 0 })
        let carry = 0
        top.forEach((topDigit, index) => {
            const product = topDigit * digit + carry
            cells.push({
                kind: 'mul', pos: rank + index, index,
                top: topDigit, digit, cin: carry, product,
                value: product % 10, carry: Math.floor(product / 10),
            })
            carry = Math.floor(product / 10)
        })
        if (carry) cells.push({ kind: 'carry', pos: rank + top.length, value: carry })
        lines.push({ rank, digit, cells, value: a * digit * 10 ** rank })
    })
    return lines
}

/**
 * Colonnes de l'addition des produits partiels (même découpage que
 * l'addition posée). Vide s'il n'y a qu'une ligne : rien à additionner.
 */
export const buildSumColumns = (lines) => (lines.length > 1 ? buildColumns(lines.map(line => line.value)) : [])

/** Nombre de colonnes du résultat (chiffres de a × b). */
export const productLength = (a, b) => String(a * b).length

/** Le calcul d'une case de multiplication, ex. « 7 × 6 + 4 ». */
export const cellExpression = (cell) => `${cell.top} × ${cell.digit}` + (cell.cin ? ` + ${cell.cin}` : '')

/** La case en cours de la phase de multiplication (null sinon). */
export const currentCell = (state) =>
    (state.ph === 'm' && !state.done ? state.lines[state.li]?.cells[state.k] ?? null : null)

/**
 * Prépare les lignes de la multiplication posée :
 * le nombre du haut (avec les retenues de la ligne en cours en petit
 * au-dessus), le multiplicateur (signe ×), les produits partiels (signe +
 * devant les suivants) puis, s'il y a plusieurs lignes, le résultat.
 */
export function buildPaper(state) {
    if (!state.lines.length) return { rows: [{ items: [] }], columnsCount: 1 }

    const L = state.L
    const column = (pos) => L - pos + 1
    const cell = currentCell(state)
    const summing = state.ph === 's' && !state.done
    const sumColumn = summing ? state.sumCols[state.sj] : null

    // Nombre du haut : la retenue d'un chiffre apparaît quand on le multiplie.
    const topItems = digitsOf(state.a).map((digit, index) => {
        const carry = cell?.kind === 'mul' && cell.index === index && cell.cin
            ? `<span class="sm">${cell.cin}</span>` : ''
        return { col: column(index), text: carry + digit, hl: cell?.kind === 'mul' && cell.index === index }
    })

    // Multiplicateur : on surligne le chiffre par lequel on multiplie.
    const line = state.ph === 'm' && !state.done ? state.lines[state.li] : null
    const bottomItems = [{ col: 1, text: '×' }, ...digitsOf(state.b).map((digit, rank) => ({
        col: column(rank), text: String(digit), hl: cell?.kind === 'mul' && line?.rank === rank,
    }))]

    const multiLines = state.lines.length > 1
    const lineRows = state.lines.map((ln, n) => {
        const items = n > 0 ? [{ col: 1, text: '+' }] : []
        const written = n < state.li || state.ph !== 'm' || state.done ? ln.cells.length : n === state.li ? state.k : 0
        ln.cells.forEach((c, k) => {
            // Retenue de l'addition, en petit au-dessus de la 1re ligne.
            const sumIndex = c.pos
            const sumCarry = n === 0 && multiLines && (state.ph === 's' || state.done)
                && state.sumCols[sumIndex]?.cin > 0 && (state.done || state.sj >= sumIndex)
                ? `<span class="sm">${state.sumCols[sumIndex].cin}</span>` : ''
            if (k < written) {
                items.push({
                    col: column(c.pos), text: sumCarry + c.value,
                    w: true,
                    // Le 0 du décalage s'écrit en rouge.
                    shift: c.kind === 'zero',
                    // Pendant l'addition, on surligne la colonne en cours.
                    hl: sumColumn ? sumIndex === state.sj : false,
                })
            } else if (n === state.li && k === state.k && state.ph === 'm' && !state.done) {
                items.push({ col: column(c.pos), text: state.entry, input: true, ...(c.kind === 'zero' && { shift: true }) })
            }
        })
        // Colonnes de l'addition sans chiffre dans la ligne : rien à afficher.
        if (n === 0 && multiLines && (state.ph === 's' || state.done)) {
            state.sumCols.forEach((col, j) => {
                if (j < ln.cells.length || !col.cin || !(state.done || state.sj >= j)) return
                items.push({ col: column(j), text: `<span class="sm">${col.cin}</span>` })
            })
        }
        return { items }
    })

    const rows = [{ items: topItems }, { items: bottomItems, ul: [1, L + 1] }]
    if (multiLines) {
        lineRows[lineRows.length - 1].ul = [1, L + 1]
        rows.push(...lineRows)
        const result = []
        state.sumCols.forEach((col, j) => {
            if (j < state.res.length) {
                result.push({ col: column(j), text: String(state.res[j]), w: true })
            } else if (summing && j === state.sj) {
                result.push({ col: column(j), text: state.entry, input: true })
            }
        })
        rows.push({ items: result })
    } else {
        rows.push(...lineRows)
    }
    rows.push({ items: [] })

    return { rows, columnsCount: L + 1 }
}

/** Le calcul complet, ex. « 347 × 26 ». */
export const productExpression = (a, b) => `${formatNum(a)} × ${formatNum(b)}`

/** Consigne correspondant à la case ou à la colonne courante. */
export function buildInstruction(state) {
    if (!state.lines.length) return ''

    if (state.done) {
        return `<b>Bravo !</b> ${productExpression(state.a, state.b)} = <b>${formatNum(state.a * state.b)}</b>.`
    }

    if (state.ph === 's') {
        const col = state.sumCols[state.sj]
        const name = COLUMN_NAMES[state.sj]
        if (col.extra) return `Il ne reste que la retenue : écris <b>${col.cin}</b> dans la colonne des ${name}.`
        if (isCopyColumn(col)) return `Il n’y a qu’un chiffre dans la colonne des ${name} : on recopie <b>${col.r}</b>.`
        return `Additionne les lignes. Colonne des <b>${name}</b> : calcule <b>${columnExpression(col)}</b>`
            + (col.cin ? ' (avec la retenue)' : '')
            + ' et écris le chiffre des unités du résultat.'
    }

    const line = state.lines[state.li]
    const cell = line.cells[state.k]
    const name = COLUMN_NAMES[cell.pos]
    if (cell.kind === 'zero') {
        return `On multiplie par le chiffre des <b>${rankName(line.rank)}</b> (<b>${line.digit}</b>) : la ligne est décalée. `
            + `Écris un <b>0</b> dans la colonne des ${name}.`
    }
    if (cell.kind === 'carry') {
        return `Il ne reste que la retenue : écris <b>${cell.value}</b> dans la colonne des ${name}.`
    }
    return `Calcule <b>${cellExpression(cell)}</b>`
        + (cell.cin ? ' (avec la retenue)' : '')
        + ` et écris le chiffre des unités dans la colonne des ${name}.`
}
