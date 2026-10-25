/** Formulaire « mon exercice » de la droite graduée. */

export const customFields = [
    { id: 'deb', label: 'Début de la droite', value: '', placeholder: 'ex. 9,4' },
    { id: 'fin', label: 'Fin de la droite', value: '', placeholder: 'ex. 10,4' },
    { id: 'n', label: 'Nombre d’intervalles', value: '', placeholder: 'ex. 10' },
    { id: 'a', label: 'Numéro du repère indiqué par la flèche', value: '', placeholder: 'ex. 4' },
]

export const decimalsOf = (raw) => {
    const part = String(raw).replace(/\s/g, '').replace(',', '.').split('.')[1]
    return part ? part.length : 0
}

export const parseNumber = (raw) => parseFloat(String(raw).replace(/\s/g, '').replace(',', '.'))

/** Convertit le formulaire en données numériques (unités mises à l'échelle). */
export const readValues = (values) => {
    const decimals = Math.max(decimalsOf(values.deb), decimalsOf(values.fin))
    const unit = Math.pow(10, decimals)
    const start = Math.round(parseNumber(values.deb) * unit)
    const end = Math.round(parseNumber(values.fin) * unit)

    return {
        decimals,
        unit,
        start,
        end,
        distance: end - start,
        intervals: parseNumber(values.n),
        arrow: parseNumber(values.a),
    }
}

export const validateCustom = (values) => {
    const { decimals, distance, intervals, arrow } = readValues(values)

    if ([values.deb, values.fin, values.n, values.a].some(value => isNaN(parseNumber(value)))) {
        return 'Remplis tous les champs.'
    }
    if (decimals > 3) return 'Trois chiffres après la virgule au maximum.'
    if (!(distance > 0)) return 'La fin doit être plus grande que le début.'
    if (!Number.isInteger(intervals) || intervals < 2 || intervals > 20) return 'Le nombre d’intervalles doit être un entier entre 2 et 20.'
    if (distance % intervals !== 0) return 'Cet écart ne se partage pas en intervalles égaux avec ces nombres : change le nombre d’intervalles.'
    if (!Number.isInteger(arrow) || arrow < 1 || arrow > intervals - 1) return `La flèche doit être sur un trait intérieur : choisis un numéro entre 1 et ${intervals - 1}.`
    return null
}

/** Transforme le formulaire en paramètres de droite graduée. */
export const parseCustom = (values) => {
    const { decimals, unit, start, end, distance, intervals, arrow } = readValues(values)

    return {
        d: decimals,
        u: unit,
        s: start,
        N: intervals,
        h: distance / intervals,
        a: arrow,
        big: decimals > 1 || end >= 100000,
    }
}
