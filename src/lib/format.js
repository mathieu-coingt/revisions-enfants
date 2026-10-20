/** Separateur de milliers : espace fine insécable. */
const group = (digits) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f')

/**
 * Formate un nombre avec `decimals` décimales (virgule française)
 * et séparateur de milliers.
 */
export const formatNum = (value, decimals = 0) => {
    const [int, dec] = Number(value).toFixed(decimals).replace('.', ',').split(',')
    return group(int) + (dec ? ',' + dec : '')
}
