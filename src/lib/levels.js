/** Les 3 niveaux communs à tous les exercices. */
export const LEVEL_IDS = ['facile', 'moyen', 'difficile']

/** Libellé du badge de niveau affiché dans un exercice. */
export const LEVEL_LABELS = { facile: 'Facile', moyen: 'Moyen', difficile: 'Difficile', perso: 'Perso' }

/** Badge d'un exercice : 'Perso' en mode personnalisé, sinon le libellé du niveau. */
export const levelBadge = (level, custom = false) =>
    custom ? LEVEL_LABELS.perso : (LEVEL_LABELS[level] || LEVEL_LABELS.facile)
