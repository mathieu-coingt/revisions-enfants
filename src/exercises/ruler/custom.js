/** Formulaire « mon exercice » de la droite graduée. */
import { parseDecimal, parseInteger, stripSpaces } from '../../lib/number'

/** Longueur maximale d'une réponse au pavé (chiffres + virgule), cf. `keyIn` de state.js. */
export const MAX_ENTRY_LENGTH = 9

export const customFields = [
    { id: 'deb', label: 'Début de la droite', value: '', placeholder: 'ex. 9,4', inputmode: 'decimal' },
    { id: 'fin', label: 'Fin de la droite', value: '', placeholder: 'ex. 10,4', inputmode: 'decimal' },
    { id: 'n', label: 'Nombre d’intervalles', value: '', placeholder: 'ex. 10', inputmode: 'numeric' },
    { id: 'a', label: 'Numéro du repère indiqué par la flèche', value: '', placeholder: 'ex. 4', inputmode: 'numeric' },
]

export const decimalsOf = (raw) => {
    const part = stripSpaces(raw).replace(',', '.').split('.')[1]
    return part ? part.length : 0
}

/** Nombre décimal positif (espaces ignorés) ; NaN si la saisie contient autre chose. */
export const parseNumber = parseDecimal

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
        intervals: parseInteger(values.n),
        arrow: parseInteger(values.a),
    }
}

/**
 * Longueur (au pavé) du plus long nombre que l'enfant aura à écrire : la
 * partie entière de la fin de la droite, plus la virgule et les décimales.
 */
const longestAnswer = (end, unit, decimals) =>
    String(Math.floor(end / unit)).length + (decimals > 0 ? decimals + 1 : 0)

export const validateCustom = (values) => {
    const fields = [values.deb, values.fin, values.n, values.a]
    if (fields.some(value => !String(value ?? '').trim())) return 'Remplis tous les champs.'
    if ([values.deb, values.fin].some(value => isNaN(parseNumber(value)))) {
        return 'Le début et la fin doivent être des nombres positifs (chiffres et une virgule seulement).'
    }

    const { decimals, unit, end, distance, intervals, arrow } = readValues(values)

    if (decimals > 3) return 'Trois chiffres après la virgule au maximum.'
    if (!(distance > 0)) return 'La fin doit être plus grande que le début.'
    // Le pavé limite la saisie : une réponse plus longue serait impossible à écrire.
    if (longestAnswer(end, unit, decimals) > MAX_ENTRY_LENGTH) {
        return `Nombres trop grands : ${MAX_ENTRY_LENGTH} caractères maximum (chiffres et virgule).`
    }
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
