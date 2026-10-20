import { onMounted, onUnmounted } from 'vue'

/**
 * Gestion centralisée du clavier (chiffres,Retour arrière,Entrée) :
 * chaque exercice l'utilise au lieu de dupliquer son propre listener.
 *
 * @param {object} options
 * @param {() => boolean} options.isActive  l'exercice est-il visible ?
 * @param {(digit: string) => void} options.onDigit
 * @param {() => void} options.onDelete
 * @param {() => void} options.onEnter
 * @param {(key: string) => boolean} [options.onExtraKey]  touche supplémentaire (ex. ',')
 */
export function useKeypad({ isActive, onDigit, onDelete, onEnter, onExtraKey }) {
    const onKeyDown = (event) => {
        if (!isActive()) return
        if (/^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return

        if (event.key.length === 1 && event.key >= '0' && event.key <= '9') {
            onDigit(event.key)
        } else if (event.key === ',' || event.key === '.') {
            if (onExtraKey?.(event.key)) event.preventDefault()
        } else if (event.key === 'Backspace') {
            event.preventDefault()
            onDelete()
        } else if (event.key === 'Enter' && event.target.tagName !== 'BUTTON') {
            onEnter()
        }
    }

    onMounted(() => document.addEventListener('keydown', onKeyDown))
    onUnmounted(() => document.removeEventListener('keydown', onKeyDown))
}
