<script setup>
/**
 * Bouton de bascule du thème (clair ⇄ sombre).
 *
 * L'icône affichée est celle du mode vers lequel on bascule :
 * la lune en mode clair (passer en mode sombre), le soleil en mode sombre.
 * Icônes vectorielles : le trait `currentColor` suit la couleur du bouton
 * → l'icône reste lisible sur le fond de la variante utilisée.
 */
import { computed } from 'vue'
import ActionButton from './ActionButton.vue'
import IconGlyph from './IconGlyph.vue'
import { themeState, toggleTheme } from '../lib/theme'

const isDark = computed(() => themeState.theme === 'dark')
const label = computed(() => (isDark.value ? 'Passer en mode clair' : 'Passer en mode sombre'))
</script>

<template>
    <ActionButton
        variant="soft-primary"
        size="sm"
        class="whitespace-nowrap"
        :title="label"
        :aria-label="label"
        data-testid="theme-toggle"
        @click="toggleTheme"
    >
        <IconGlyph :name="isDark ? 'sun' : 'moon'" size-class="w-5 h-5" />
    </ActionButton>
</template>
