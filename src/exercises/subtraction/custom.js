/** Formulaire « mon exercice » de la soustraction. */

export const customFields = [
    { id: 'a', label: 'Nombre du haut', value: '', placeholder: 'ex. 5321', inputmode: 'numeric' },
    { id: 'b', label: 'Nombre à retirer', value: '', placeholder: 'ex. 287', inputmode: 'numeric' },
]

export const validateCustom = (values) => {
    if ([values.a, values.b].some(value => !String(value ?? '').trim())) {
        return 'Remplis tous les champs.'
    }
    const top = parseInt(values.a, 10)
    const bottom = parseInt(values.b, 10)
    if (!Number.isInteger(top) || !Number.isInteger(bottom)) return 'Utilise des nombres entiers.'
    if (bottom < 1 || top <= bottom) return 'Le nombre du haut doit être plus grand que celui à retirer.'
    if (top > 999999999) return 'Nombre trop grand (9 chiffres maximum).'
    return null
}

export const parseCustom = (values) => ({
    a: parseInt(values.a, 10),
    b: parseInt(values.b, 10),
})
