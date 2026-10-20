/** Formulaire « mon exercice » de la division (partagé entre l'accueil et l'exercice). */

export const customFields = [
    { id: 'dividend', label: 'Nombre à diviser (dividende) :', value: '', placeholder: 'ex. 846', inputmode: 'numeric' },
    { id: 'divisor', label: 'Diviseur :', value: '', placeholder: 'ex. 4', inputmode: 'numeric' },
]

export const validateCustom = (values) => {
    if ([values.dividend, values.divisor].some(value => !String(value ?? '').trim())) {
        return 'Remplis tous les champs.'
    }
    const dividend = parseInt(values.dividend, 10)
    const divisor = parseInt(values.divisor, 10)
    if (isNaN(dividend) || isNaN(divisor) || divisor <= 0 || dividend <= divisor) {
        return 'Vérifie tes nombres : le diviseur doit être supérieur à 0 et inférieur au dividende !'
    }
    if (dividend > 999999 || divisor > 999) {
        return 'Nombres trop grands : dividende 999 999 maximum, diviseur 999 maximum.'
    }
    return null
}

export const parseCustom = (values) => ({
    dividend: parseInt(values.dividend, 10),
    divisor: parseInt(values.divisor, 10),
})
