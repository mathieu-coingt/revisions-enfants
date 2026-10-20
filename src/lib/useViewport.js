import { onMounted, onUnmounted, ref } from 'vue'

/** Largeur de la fenêtre (réactive), pour recalculer la taille des cases. */
export function useViewportWidth() {
    const width = ref(window.innerWidth)
    const onResize = () => { width.value = window.innerWidth }

    onMounted(() => window.addEventListener('resize', onResize))
    onUnmounted(() => window.removeEventListener('resize', onResize))

    return width
}
