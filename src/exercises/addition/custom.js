/** Formulaire « mon exercice » de l'addition. */
import { parseInteger } from '../../lib/number'

/** Le résultat ne dépasse pas 6 chiffres (la feuille reste lisible sur téléphone). */
export const MAX_TOTAL = 999999

export const customFields = [
    { id: 'a', label: 'Premier nombre', value: '', placeholder: 'ex. 4587', inputmode: 'numeric' },
    { id: 'b', label: 'Nombre à ajouter', value: '', placeholder: 'ex. 2736', inputmode: 'numeric' },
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
    if (top + bottom > MAX_TOTAL) return 'Nombres trop grands (résultat de 6 chiffres maximum).'
    return null
}

export const parseCustom = (values) => ({
    a: parseInteger(values.a),
    b: parseInteger(values.b),
})
