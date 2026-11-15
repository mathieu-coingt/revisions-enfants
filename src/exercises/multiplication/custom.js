/** Formulaire « mon exercice » de la multiplication. */
import { parseInteger } from '../../lib/number'

/** Le résultat ne dépasse pas 7 chiffres (la feuille reste lisible sur téléphone). */
export const MAX_PRODUCT = 9999999
/** Le multiplicateur a 3 chiffres au plus (3 lignes à additionner). */
export const MAX_MULTIPLIER = 999

export const customFields = [
    { id: 'a', label: 'Nombre à multiplier', value: '', placeholder: 'ex. 347', inputmode: 'numeric' },
    { id: 'b', label: 'Multiplié par', value: '', placeholder: 'ex. 26', inputmode: 'numeric' },
]

export const validateCustom = (values) => {
    if ([values.a, values.b].some(value => !String(value ?? '').trim())) {
        return 'Remplis tous les champs.'
    }
    // Lecture stricte : « 4 587 » vaut 4587, « 12,5 » ou « 12abc » sont refusés.
    const top = parseInteger(values.a)
    const bottom = parseInteger(values.b)
    if (!Number.isInteger(top) || !Number.isInteger(bottom)) return 'Utilise des nombres entiers.'
    if (top < 1 || bottom < 1) return 'Les deux nombres doivent être plus grands que 0.'
    if (bottom > MAX_MULTIPLIER) return 'Le second nombre a 3 chiffres au maximum.'
    if (top * bottom > MAX_PRODUCT) return 'Nombres trop grands (résultat de 7 chiffres maximum).'
    return null
}

export const parseCustom = (values) => ({
    a: parseInteger(values.a),
    b: parseInteger(values.b),
})
