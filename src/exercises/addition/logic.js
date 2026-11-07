import { formatNum } from '../../lib/format'

/** Noms des colonnes, de l'unité vers la gauche. */
export const COLUMN_NAMES = [
    'unités', 'dizaines', 'centaines',
    'unités de mille', 'dizaines de mille', 'centaines de mille',
    'millions',
]

/**
 * Découpe `a + b` en colonnes (de l'unité vers la gauche) et calcule pour
 * chacune : chiffres du haut / du bas (null si absent), retenue entrante,
 * somme de la colonne, chiffre écrit et retenue sortante.
 * Si la dernière colonne donne une retenue, une colonne « extra » est ajoutée :
 * l'enfant y recopie la retenue.
 */
export function buildColumns(a, b) {
    const top = String(a).split('').reverse().map(Number)
    const bottom = String(b).split('').reverse().map(Number)
    const length = Math.max(top.length, bottom.length)

    let carry = 0
    const columns = []
    for (let j = 0; j < length; j++) {
        const t = top[j] ?? null
        const bt = bottom[j] ?? null
        const sum = (t ?? 0) + (bt ?? 0) + carry
        columns.push({ t, bt, cin: carry, sum, r: sum % 10, carry: sum >= 10 ? 1 : 0, extra: false })
        carry = sum >= 10 ? 1 : 0
    }
    if (carry) columns.push({ t: null, bt: null, cin: 1, sum: 1, r: 1, carry: 0, extra: true })

    return columns
}

/** Nombre de retenues d'une addition. */
export const carriesCount = (columns) => columns.filter(column => column.carry).length

/**
 * La question « retenue ? » est posée après chaque chiffre écrit, sauf quand
 * elle est évidente : colonne de la retenue finale, ou colonne à un seul
 * chiffre sans retenue entrante (on recopie le chiffre).
 */
export const asksCarry = (column) => !column.extra && !(column.cin === 0 && (column.t === null || column.bt === null))

/** Le calcul de la colonne, ex. « 7 + 5 + 1 » (la retenue est le dernier terme). */
export const columnExpression = (column) => {
    const terms = [column.t, column.bt].filter(value => value !== null)
    if (column.cin) terms.push(column.cin)
    return terms.join(' + ')
}

/**
 * Prépare les lignes de l'addition posée : nombre du haut (avec les retenues
 * en petit au-dessus), nombre du bas (avec le signe +), résultat, ligne vide.
 */
export function buildPaper(state) {
    if (!state.cols.length) return { rows: [{ items: [] }], columnsCount: 1 }

    const column = (j) => state.L - j + 1
    const active = (j) => j === state.j && !state.done
    // La retenue d'une colonne apparaît une fois la colonne précédente terminée.
    const carryShown = (j) => state.cols[j].cin === 1 && state.j >= j

    const top = []
    state.cols.forEach((col, j) => {
        const carry = carryShown(j) ? '<span class="sm">1</span>' : ''
        if (col.t === null && !carry) return
        top.push({ col: column(j), text: carry + (col.t ?? ''), hl: active(j) })
    })

    const bottom = [{ col: 1, text: '+' }]
    state.cols.forEach((col, j) => {
        if (col.bt === null) return
        bottom.push({ col: column(j), text: String(col.bt), hl: active(j) })
    })

    const result = []
    state.cols.forEach((col, j) => {
        if (j < state.res.length) {
            result.push({ col: column(j), text: String(state.res[j]), w: true })
        } else if (active(j) && state.ph === 'r') {
            result.push({ col: column(j), text: state.entry, input: true })
        }
    })

    return {
        rows: [
            { items: top },
            { items: bottom, ul: [1, state.L + 1] },
            { items: result },
            { items: [] },
        ],
        columnsCount: state.L + 1,
    }
}

/** Consigne correspondant à la phase courante. */
export function buildInstruction(state) {
    if (!state.cols.length) return ''

    if (state.done) {
        const total = state.a + state.b
        return `<b>Bravo !</b> ${formatNum(state.a)} + ${formatNum(state.b)} = <b>${formatNum(total)}</b>.<br>Vérification : ${formatNum(total)} − ${formatNum(state.b)} = ${formatNum(state.a)}`
    }

    const current = state.cols[state.j]
    const name = COLUMN_NAMES[state.j]

    if (state.ph === 'c') {
        return `${columnExpression(current)} = <b>${current.sum}</b>. Faut-il <b>retenir 1</b> pour la colonne des ${COLUMN_NAMES[state.j + 1]} ?`
    }
    if (current.extra) {
        return `Il ne reste que la retenue : écris <b>1</b> dans la colonne des ${name}.`
    }
    if (current.cin === 0 && (current.t === null || current.bt === null)) {
        return `Il n’y a qu’un chiffre dans la colonne des ${name} : on recopie <b>${current.t ?? current.bt}</b>.`
    }
    return `Colonne des <b>${name}</b> : calcule <b>${columnExpression(current)}</b>`
        + (current.cin ? ' (avec la retenue)' : '')
        + ' et écris le chiffre des unités du résultat.'
}
