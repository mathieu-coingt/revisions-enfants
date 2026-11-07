/**
 * Lecture stricte des nombres saisis dans les formulaires « Mode personnalisé ».
 *
 * Les espaces (dont le séparateur de milliers U+202F affiché par l'app) sont
 * ignorés ; tout autre caractère parasite rend la saisie invalide (NaN) au lieu
 * d'être tronqué en silence comme avec parseInt / parseFloat (« 5 321 » → 5,
 * « 12abc » → 12).
 */

/** Retire tous les espaces (espace, insécable, espace fine…). */
export const stripSpaces = (raw) => String(raw ?? '').replace(/\s/g, '')

/** Entier positif ou nul (« 5 321 » → 5321) ; NaN si la saisie n'est pas un entier. */
export const parseInteger = (raw) => {
    const text = stripSpaces(raw)
    return /^\d+$/.test(text) ? Number(text) : NaN
}

/** Nombre décimal positif, virgule ou point (« 12,5 » → 12.5) ; NaN sinon. */
export const parseDecimal = (raw) => {
    const text = stripSpaces(raw).replace(',', '.')
    return /^\d+(\.\d+)?$/.test(text) ? Number(text) : NaN
}

/**
 * Une saisie numérique correspond-elle à la valeur attendue (exprimée en
 * unités entières : `expected = valeur × unit`) ? Comparaison à une tolérance
 * près des erreurs de flottants — **sans arrondir** : 12,46 ne vaut pas 12,5.
 */
export const matchesScaled = (value, unit, expected) => Math.abs(value * unit - expected) < 1e-6
