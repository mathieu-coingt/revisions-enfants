<script setup>
import ActionButton from './ActionButton.vue'
import IconGlyph from './IconGlyph.vue'

/**
 * Barre d'outils standard d'un exercice :
 * « Nouvel exercice », « Mode personnalisé », « Recommencer ».
 * Le bouton « Mode personnalisé » reprend le libellé et la couleur orange
 * (`warning`) de l'écran « Choisis ton niveau ».
 */
defineProps({
    newLabel: { type: String, default: 'Nouvel exercice' },
})

defineEmits(['new', 'custom', 'restart'])
</script>

<template>
    <ActionButton variant="soft-warning" size="xs" @click="$emit('new')">
        <IconGlyph name="rotate-cw" size-class="w-3.5 h-3.5" />
        {{ newLabel }}
    </ActionButton>
    <ActionButton variant="warning" size="xs" @click="$emit('custom')">
        <IconGlyph name="pencil" size-class="w-3.5 h-3.5" />
        Mode personnalisé
    </ActionButton>
    <ActionButton variant="soft-primary" size="xs" @click="$emit('restart')">
        <IconGlyph name="rotate-ccw" size-class="w-3.5 h-3.5" />
        Recommencer
    </ActionButton>
</template>
