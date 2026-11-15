import { formatNum } from '../../lib/format'

/** Noms des colonnes, de l'unité vers la gauche. */
export const COLUMN_NAMES = [
    'unités', 'dizaines', 'centaines',
    'unités de mille', 'dizaines de mille', 'centaines de mille',
    'millions',
]

/**
 * Découpe l'addition des `numbers` (2 ou 3 nombres) en colonnes, de l'unité
 * vers la gauche, et calcule pour chacune : les chiffres de chaque nombre
 * (`digits`, null si absent), la retenue entrante, la somme de la colonne,
 * le chiffre écrit et la retenue sortante (0, 1 ou 2 avec 3 nombres :
 * 9 + 9 + 9 + 2 = 29 au plus).
 * Si la dernière colonne donne une retenue, une colonne « extra » est ajoutée :
 * l'enfant y recopie la retenue.
 */
export function buildColumns(...numbers) {
    const terms = numbers.flat().map(value => String(value).split('').reverse().map(Number))
    const length = Math.max(...terms.map(digits => digits.length))

    let carry = 0
    const columns = []
    for (let j = 0; j < length; j++) {
        const digits = terms.map(term => term[j] ?? null)
        const sum = digits.reduce((total, digit) => total + (digit ?? 0), 0) + carry
        const out = Math.floor(sum / 10)
        columns.push({ digits, cin: carry, sum, r: sum % 10, carry: out, extra: false })
        carry = out
    }
    if (carry) {
        columns.push({ digits: terms.map(() => null), cin: carry, sum: carry, r: carry, carry: 0, extra: true })
    }

    return columns
}

/** Nombre de retenues d'une addition (colonnes qui donnent une retenue). */
export const carriesCount = (columns) => columns.filter(column => column.carry).length

/** Chiffres présents dans la colonne (sans les cases vides). */
const presentDigits = (column) => column.digits.filter(value => value !== null)

/** Colonne où l'on recopie simplement l'unique chiffre (pas de retenue entrante). */
export const isCopyColumn = (column) => !column.extra && column.cin === 0 && presentDigits(column).length === 1

/**
 * La question « retenue ? » est posée après chaque chiffre écrit, sauf quand
 * elle est évidente : colonne de la retenue finale, ou colonne à un seul
 * chiffre sans retenue entrante (on recopie le chiffre).
 */
export const asksCarry = (column) => !column.extra && !isCopyColumn(column)

/** Le calcul de la colonne, ex. « 7 + 5 + 1 » (la retenue est le dernier terme). */
export const columnExpression = (column) => {
    const terms = presentDigits(column)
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
    const carryShown = (j) => state.cols[j].cin > 0 && state.j >= j
    const count = state.nums.length

    // Une ligne par nombre : retenues en petit au-dessus du premier, signe + devant les suivants.
    const numberRows = state.nums.map((_, n) => {
        const items = n === 0 ? [] : [{ col: 1, text: '+' }]
        state.cols.forEach((col, j) => {
            const digit = col.digits[n]
            const carry = n === 0 && carryShown(j) ? `<span class="sm">${col.cin}</span>` : ''
            if (digit === null && !carry) return
            items.push({ col: column(j), text: carry + (digit ?? ''), hl: active(j) })
        })
        return n === count - 1 ? { items, ul: [1, state.L + 1] } : { items }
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
        rows: [...numberRows, { items: result }, { items: [] }],
        columnsCount: state.L + 1,
    }
}

/** Le calcul complet, ex. « 4 587 + 2 736 + 512 ». */
export const sumExpression = (nums) => nums.map(value => formatNum(value)).join(' + ')

/**
 * Vérification par la soustraction : on retire les nombres un à un en
 * partant du dernier, ex. « 7 835 − 512 − 2 736 = 4 587 ».
 */
export const checkExpression = (nums) => {
    const total = nums.reduce((sum, value) => sum + value, 0)
    const removed = nums.slice(1).reverse().map(value => formatNum(value)).join(' − ')
    return `${formatNum(total)} − ${removed} = ${formatNum(nums[0])}`
}

/** Consigne correspondant à la phase courante. */
export function buildInstruction(state) {
    if (!state.cols.length) return ''

    if (state.done) {
        const total = state.nums.reduce((sum, value) => sum + value, 0)
        return `<b>Bravo !</b> ${sumExpression(state.nums)} = <b>${formatNum(total)}</b>.<br>Vérification : ${checkExpression(state.nums)}`
    }

    const current = state.cols[state.j]
    const name = COLUMN_NAMES[state.j]

    if (state.ph === 'c') {
        return state.nums.length > 2
            ? `${columnExpression(current)} = <b>${current.sum}</b>. Combien faut-il <b>retenir</b> pour la colonne des ${COLUMN_NAMES[state.j + 1]} ?`
            : `${columnExpression(current)} = <b>${current.sum}</b>. Faut-il <b>retenir 1</b> pour la colonne des ${COLUMN_NAMES[state.j + 1]} ?`
    }
    if (current.extra) {
        return `Il ne reste que la retenue : écris <b>${current.cin}</b> dans la colonne des ${name}.`
    }
    if (isCopyColumn(current)) {
        return `Il n’y a qu’un chiffre dans la colonne des ${name} : on recopie <b>${current.r}</b>.`
    }
    return `Colonne des <b>${name}</b> : calcule <b>${columnExpression(current)}</b>`
        + (current.cin ? ' (avec la retenue)' : '')
        + ' et écris le chiffre des unités du résultat.'
}
