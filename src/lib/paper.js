/** Calcule la largeur d'une case de la feuille à carreaux. */
export const computeCellWidth = (available, columns, { min = 28, max = 56 } = {}) =>
    Math.max(min, Math.min(max, Math.floor(available / columns)))

/**
 * Largeur de la colonne de lecture (px) : toutes les zones de l'app
 * (cartes, consigne, pavé numérique, CTA) partagent cette largeur.
 * Doit rester synchronisé avec la variable CSS `--col` (src/styles/main.css).
 */
export const READING_COLUMN = 940

/**
 * Largeur utile de la feuille à carreaux, déduite de la fenêtre.
 *
 * On retranche :
 * - la gouttière de la page (`main` : 12 px de chaque côté en petit écran,
 *   24 px à partir de 640 px) ;
 * - l'encombrement de la carte d'exercice (padding + contour) ;
 * - la largeur de la colonne de lecture (940 px), dans laquelle la carte
 *   d'exercice est elle-même limitée.
 *
 * Résultat : la feuille à carreaux tient dans la carte sans débordement, et
 * le calcul ne dépend que de la largeur de la fenêtre (pas du DOM).
 */
export const availablePaperWidth = (viewportWidth, { max = READING_COLUMN } = {}) => {
    const wide = viewportWidth >= 640
    const gutter = wide ? 48 : 24
    const card = wide ? 48 : 40
    const column = Math.min(max, viewportWidth - gutter)
    return Math.max(180, column - card)
}
