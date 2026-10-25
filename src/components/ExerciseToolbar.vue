<script setup>
import ActionButton from './ActionButton.vue'
import IconGlyph from './IconGlyph.vue'

/**
 * Barre d'outils standard d'un exercice :
 * « Nouvel exercice », « Mode personnalisé », puis une action secondaire.
 * Le bouton « Mode personnalisé » reprend le libellé et la couleur orange
 * (`warning`) de l'écran « Choisis ton niveau ».
 *
 * L'action secondaire est « Recommencer » par défaut ; un exercice peut la
 * remplacer (ex. « Changer de niveau » pour le jeu de tables).
 */
defineProps({
    newLabel: { type: String, default: 'Nouvel exercice' },
    /** certains exercices n'ont pas de « Mode personnalisé » (jeu de tables) */
    showCustom: { type: Boolean, default: true },
    /** libellé de la 3e action (par défaut « Recommencer ») */
    secondaryLabel: { type: String, default: 'Recommencer' },
    /** icône de la 3e action */
    secondaryIcon: { type: String, default: 'rotate-ccw' },
})

defineEmits(['new', 'custom', 'secondary'])
</script>

<template>
    <ActionButton variant="soft-warning" size="xs" @click="$emit('new')">
        <IconGlyph name="rotate-cw" size-class="w-3.5 h-3.5" />
        {{ newLabel }}
    </ActionButton>
    <ActionButton v-if="showCustom" variant="warning" size="xs" @click="$emit('custom')">
        <IconGlyph name="pencil" size-class="w-3.5 h-3.5" />
        Mode personnalisé
    </ActionButton>
    <ActionButton variant="soft-primary" size="xs" @click="$emit('secondary')">
        <IconGlyph :name="secondaryIcon" size-class="w-3.5 h-3.5" />
        {{ secondaryLabel }}
    </ActionButton>
</template>
