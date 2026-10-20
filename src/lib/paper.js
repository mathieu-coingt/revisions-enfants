/** Calcule la largeur d'une case de la feuille à carreaux. */
export const computeCellWidth = (available, columns, { min = 28, max = 60 } = {}) =>
    Math.max(min, Math.min(max, Math.floor(available / columns)))
