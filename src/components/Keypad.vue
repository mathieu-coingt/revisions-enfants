<script setup>
/**
 * Pavé numérique partagé par les quatre exercices.
 *
 * Chaque touche donne un **retour immédiat** quand on appuie (clic, touch ou
 * clavier physique) : la touche s'enfonce brièvement (`.key-press`) et le
 * téléphone vibre légèrement. Sans ce retour, l'enfant n'a aucun signe que
 * sa frappe a été prise en compte (hors le chiffre qui s'inscrit).
 */
import { onMounted, onUnmounted, ref } from 'vue'
import ActionButton from './ActionButton.vue'

const props = defineProps({
    keys: { type: Array, default: () => ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '⌫'] },
})

const emit = defineEmits(['key'])

/** Durée minimale pendant laquelle l'état « enfoncé » reste visible. */
const MIN_FLASH_MS = 140

/** Touche actuellement enfoncée. */
const pressed = ref('')
/** Origine de l'appui en cours : 'pointer' ou 'keyboard'. */
let source = null
let timer = null

const setPressed = (key) => {
    pressed.value = key
    if (timer) {
        clearTimeout(timer)
        timer = null
    }
}

const clearPressed = (key, delay = 0) => {
    if (pressed.value !== key) return
    if (timer) return
    timer = setTimeout(() => {
        pressed.value = ''
        timer = null
    }, delay)
}

/** Vibration courte (si l'appareil la gère) : retour « haptique ». */
const buzz = () => {
    try {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            navigator.vibrate(12)
        }
    } catch (e) {
        /* la vibration n'est pas disponible : on l'ignore */
    }
}

/* ---------- Appui au doigt / à la souris ---------- */

const onPointerDown = (key, event) => {
    source = 'pointer'
    setPressed(key)
    if (event?.pointerType === 'touch') buzz()
}

const onPointerUp = (key) => {
    if (source !== 'pointer') return
    source = null
    clearPressed(key, MIN_FLASH_MS)
}

/* ---------- Clavier physique ---------- */

/** Touche du pavé correspondant à une touche du clavier physique. */
const matchKey = (eventKey) => {
    if (props.keys.includes(eventKey)) return eventKey
    if (eventKey === 'Backspace' && props.keys.includes('⌫')) return '⌫'
    return null
}

const onKeyDown = (event) => {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return
    const key = matchKey(event.key)
    if (!key) return
    source = 'keyboard'
    setPressed(key)
    clearPressed(key, MIN_FLASH_MS)
}

const onKeyUp = (event) => {
    if (source !== 'keyboard') return
    const key = matchKey(event.key)
    if (!key) return
    source = null
    clearPressed(key)
}

onMounted(() => {
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('keyup', onKeyUp)
})
onUnmounted(() => {
    document.removeEventListener('keydown', onKeyDown)
    document.removeEventListener('keyup', onKeyUp)
})
</script>

<template>
    <div data-testid="keypad" class="grid grid-cols-6 gap-2 w-full max-w-[var(--col)] mx-auto">
        <ActionButton
            v-for="key in props.keys"
            :key="key"
            variant="keypad"
            size="key"
            :class="{ 'key-press': pressed === key }"
            @pointerdown="onPointerDown(key, $event)"
            @pointerup="onPointerUp(key)"
            @pointerleave="onPointerUp(key)"
            @pointercancel="onPointerUp(key)"
            @click="emit('key', key)"
        >{{ key }}</ActionButton>
    </div>
</template>
