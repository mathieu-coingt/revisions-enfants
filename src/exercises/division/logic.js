/**
 * Logique de la division posée : génération des étapes et construction
 * de la feuille à carreaux (pure, sans dépendance au DOM).
 */

export const ORD = { q: 0, p: 1, r: 2, b: 3, done: 4 }

/** Colonne de grille du chiffre i (la colonne 1 est réservée au signe). */
export const gc = (i) => i + 2

/**
 * Découpe le dividende en tranches et calcule, pour chaque étape,
 * le quotient, le produit et le reste.
 */
export function generateSteps(digits, divisor) {
    const n = digits.length
    let k = 0
    let value = 0
    while (k < n && value < divisor) {
        value = value * 10 + digits[k]
        k++
    }

    const steps = []
    let start = 0
    let end = k - 1
    let width = value

    while (true) {
        const quotient = Math.floor(width / divisor)
        const product = quotient * divisor
        const rest = width - product
        const step = { start, end, w: width, q: quotient, p: product, r: rest, last: end === n - 1 }
        steps.push(step)
        if (step.last) break
        if (quotient !== 0) start = end - String(rest).length + 1
        end++
        width = rest * 10 + digits[end]
    }

    return steps
}

const passed = (state, stepIndex, phase) => stepIndex < state.si || ORD[state.phase] > ORD[phase]

const addDigits = (row, text, end) => {
    for (let k = 0; k < text.length; k++) {
        row.items.push({ col: gc(end - text.length + 1 + k), text: text[k], w: true })
    }
}

/**
 * Construit les lignes de la feuille : ligne du dividende, puis une ligne
 * par sous-calcul (produit, reste, chiffre abaissé).
 */
export function buildPaper(state) {
    const steps = state.steps
    if (!steps.length) return { rows: [{ items: [] }], cols: 1, rowsCount: 4 }

    const current = steps[state.si]
    const cols = state.digits.length + 1
    const rowsCount = Math.max(4, steps.length + 1)

    // Ligne du dividende
    const divRow = { items: [] }
    state.digits.forEach((digit, index) => {
        const item = { col: gc(index), text: digit }
        if (!state.done && state.si === 0 && state.phase !== 'b' && index >= current.start && index <= current.end) item.hl = true
        if (!state.done && state.phase === 'b' && index === current.end + 1) {
            item.hl = true
            item.down = true
        }
        divRow.items.push(item)
    })

    // Lignes de calcul
    const rows = []
    let workRow = null

    for (let si = 0; si <= state.si; si++) {
        const step = steps[si]
        const active = si === state.si && !state.done

        if (active && state.phase !== 'b' && workRow) {
            workRow.items.forEach(item => {
                if (item.col >= gc(step.start) && item.col <= gc(step.end)) item.hl = true
            })
        }

        if (step.q !== 0) {
            if (passed(state, si, 'p') || (active && state.phase === 'p')) {
                const length = String(step.p).length
                const start = step.end - length + 1
                const row = { items: [{ col: gc(start) - 1, text: '−' }], ul: [gc(Math.min(step.start, start)), gc(step.end)] }
                if (passed(state, si, 'p')) addDigits(row, String(step.p), step.end)
                else row.items.push({ col: gc(start), span: length, input: true })
                rows.push(row)
            }
            if (passed(state, si, 'r') || (active && state.phase === 'r')) {
                const length = String(step.r).length
                const start = step.end - length + 1
                const row = { items: [] }
                if (passed(state, si, 'r')) addDigits(row, String(step.r), step.end)
                else row.items.push({ col: gc(start), span: length, input: true })
                rows.push(row)
                workRow = row
            }
        }

        if (!step.last && passed(state, si, 'b') && workRow) {
            workRow.items.push({ col: gc(step.end + 1), text: state.digits[step.end + 1], down: true })
        }
    }

    return { rows: [divRow, ...rows, { items: [] }], cols, rowsCount }
}

/** Consigne correspondant à la phase courante. */
export function buildInstruction(state) {
    if (!state.steps.length) return ''

    const step = state.steps[state.si]
    const divisor = state.divisor

    if (state.done) {
        const quotient = parseInt(state.quotient, 10)
        const rest = state.steps[state.steps.length - 1].r
        return `🎉 <b>Bravo !</b> La division est terminée.<br>Quotient : <b>${quotient}</b>, reste : <b>${rest}</b>.<br>Vérification : ${quotient} × ${divisor} + ${rest} = ${state.dividend} ✅`
    }

    switch (state.phase) {
        case 'q': {
            const intro = state.si === 0 && step.end > 0
                ? `${state.digits[0]} est trop petit pour être divisé par ${divisor} : on prend les ${step.end + 1} premiers chiffres. `
                : ''
            return `${intro}La tranche est <b>${step.w}</b>. Combien de fois <b>${divisor}</b> dans <b>${step.w}</b> ? Écris le chiffre sous le diviseur. S’il ne rentre pas, c’est 0.`
        }
        case 'p':
            return `Multiplie : <b>${step.q} × ${divisor}</b>. Écris le résultat sous <b>${step.w}</b>, aligné à droite, avec le signe −.`
        case 'r':
            return `Soustrais : <b>${step.w} − ${step.p}</b>. Écris le reste sous le trait, de droite à gauche : commence par les unités.`
        case 'b':
            return step.q === 0
                ? `${step.w} est plus petit que ${divisor} : on a écrit 0 au quotient. Abaisse le chiffre suivant : <b>${state.digits[step.end + 1]}</b>.`
                : `Le reste est ${step.r}. Abaisse le chiffre suivant du dividende : <b>${state.digits[step.end + 1]}</b>.`
    }

    return ''
}
