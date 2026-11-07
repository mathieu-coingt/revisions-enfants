/** Formulaire « mon exercice » de la soustraction. */
import { parseInteger } from '../../lib/number'

export const customFields = [
    { id: 'a', label: 'Nombre du haut', value: '', placeholder: 'ex. 5321', inputmode: 'numeric' },
    { id: 'b', label: 'Nombre à retirer', value: '', placeholder: 'ex. 287', inputmode: 'numeric' },
]

export const validateCustom = (values) => {
    if ([values.a, values.b].some(value => !String(value ?? '').trim())) {
        return 'Remplis tous les champs.'
    }
    // Lecture stricte : « 5 321 » vaut 5321, « 12,5 » ou « 12abc » sont refusés.
    const top = parseInteger(values.a)
    const bottom = parseInteger(values.b)
    if (!Number.isInteger(top) || !Number.isInteger(bottom)) return 'Utilise des nombres entiers.'
    if (bottom < 1 || top <= bottom) return 'Le nombre du haut doit être plus grand que celui à retirer.'
    if (top > 999999999) return 'Nombre trop grand (9 chiffres maximum).'
    return null
}

export const parseCustom = (values) => ({
    a: parseInteger(values.a),
    b: parseInteger(values.b),
})
