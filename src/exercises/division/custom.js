/** Formulaire « mon exercice » de la division (partagé entre l'accueil et l'exercice). */
import { parseInteger } from '../../lib/number'

export const customFields = [
    { id: 'dividend', label: 'Nombre à diviser (dividende) :', value: '', placeholder: 'ex. 846', inputmode: 'numeric' },
    { id: 'divisor', label: 'Diviseur :', value: '', placeholder: 'ex. 4', inputmode: 'numeric' },
]

export const validateCustom = (values) => {
    if ([values.dividend, values.divisor].some(value => !String(value ?? '').trim())) {
        return 'Remplis tous les champs.'
    }
    // Lecture stricte : « 5 321 » vaut 5321, « 12,5 » ou « 12abc » sont refusés.
    const dividend = parseInteger(values.dividend)
    const divisor = parseInteger(values.divisor)
    // Un nombre négatif relève de la règle « diviseur > 0 », pas d'une faute de saisie.
    const negative = [values.dividend, values.divisor].some(value => /^\s*-/.test(String(value)))
    if (!negative && (isNaN(dividend) || isNaN(divisor))) return 'Utilise des nombres entiers.'
    if (negative || divisor <= 0 || dividend <= divisor) {
        return 'Vérifie tes nombres : le diviseur doit être supérieur à 0 et inférieur au dividende !'
    }
    if (dividend > 999999 || divisor > 999) {
        return 'Nombres trop grands : dividende 999 999 maximum, diviseur 999 maximum.'
    }
    return null
}

export const parseCustom = (values) => ({
    dividend: parseInteger(values.dividend),
    divisor: parseInteger(values.divisor),
})
