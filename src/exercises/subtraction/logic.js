import { formatNum } from '../../lib/format'

/** Noms des colonnes, de l'unité vers la gauche (indexé par nombre de décimales). */
const UNIT_NAMES = [
    'millièmes', 'centièmes', 'dixièmes', 'unités', 'dizaines', 'centaines',
    'unités de mille', 'dizaines de mille', 'centaines de mille',
    'millions', 'dizaines de millions', 'centaines de millions',
]

/** Noms des colonnes pour une soustraction comportant `decimals` décimales. */
export const columnNames = (decimals) => UNIT_NAMES.slice(3 - decimals)

/**
 * Découpe `a - b` en colonnes (de l'unité vers la gauche) et calcule
 * pour chacune : retenue entrante, besoin de retenir, chiffre résultant.
 */
export function buildColumns(a, b, decimals = 0) {
    const top = String(a).padStart(decimals + 1, '0').split('').reverse().map(Number)
    const bottom = String(b).padStart(decimals + 1, '0').split('').reverse().map(Number)

    let carry = 0
    const columns = []

    for (let j = 0; j < top.length; j++) {
        const digit = top[j]
        const subtrahend = bottom[j] === undefined ? null : bottom[j]
        const sum = (subtrahend || 0) + carry
        const need = digit < sum
        const withTen = need ? digit + 10 : digit
        columns.push({ t: digit, bt: subtrahend, cin: carry, sub: sum, need, tp: withTen, r: withTen - sum })
        carry = need ? 1 : 0
    }

    return columns
}

/** Phase de la colonne : comparaison ('c') ou calcul ('r'). */
export const columnPhase = (columns, index) =>
    (columns[index].bt === null && columns[index].cin === 0) ? 'r' : 'c'

/**
 * Prépare les lignes de la soustraction posée :
 * nombre du haut, nombre du bas (avec le signe −), résultat, ligne vide.
 * Chaque ligne contient des items { col, text, hl, w }.
 */
export function buildPaper(state) {
    if (!state.cols.length) return { rows: [{ items: [] }], columnsCount: 1 }

    const isPast = (j) => j < state.j || (j === state.j && state.ph === 'r' && !state.done)
    const column = (j) => state.L - j + 1
    const comma = (j) => (state.dp > 0 && j === state.dp ? '<span style="margin-left:1px">,</span>' : '')
    const active = (j) => j === state.j && !state.done

    // Nombre du haut
    const top = state.cols.map((col, j) => ({
        col: column(j),
        text: (col.need && isPast(j) ? '<span class="sm">1</span>' : '') + col.t + comma(j),
        hl: active(j),
    }))

    // Nombre du bas (avec le signe −)
    const bottom = [{ col: 1, text: '−' }]
    state.cols.forEach((col, j) => {
        const incoming = col.cin === 1 && isPast(j - 1)
        if (col.bt === null && !incoming) return
        bottom.push({
            col: column(j),
            text: (col.bt === null ? '' : col.bt) + (incoming ? '<span class="sm">1</span>' : '') + comma(j),
            hl: active(j),
        })
    })

    // Résultat
    const result = []
    state.cols.forEach((col, j) => {
        if (j < state.res.length) {
            result.push({ col: column(j), text: state.res[j] + comma(j), w: true })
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

    const names = columnNames(state.dp)
    const current = state.cols[state.j]

    if (state.done) {
        const result = state.a - state.b
        // `state.a` / `state.b` sont des nombres mis à l'échelle (× 10^dp)
        const fmt = (value) => formatNum(value / 10 ** state.dp, state.dp)
        return `🎉 <b>Bravo !</b> ${fmt(state.a)} − ${fmt(state.b)} = <b>${fmt(result)}</b>.<br>Vérification : ${fmt(result)} + ${fmt(state.b)} = ${fmt(state.a)} ✅`
    }

    if (state.ph === 'c') {
        return `Colonne des <b>${names[state.j]}</b> : peux-tu faire <b>${current.t} − ${current.sub}</b> ?`
            + (current.cin ? ` (${current.bt || 0} + ${current.cin} de retenue = ${current.sub})` : '')
    }

    if (current.bt === null && current.cin === 0) {
        return `Il n’y a plus de chiffre en dessous : on recopie <b>${current.t}</b>. Écris-le dans la colonne des ${names[state.j]}.`
    }
    return `Calcule <b>${current.tp} − ${current.sub}</b> et écris le chiffre dans la colonne des ${names[state.j]}.`
}
