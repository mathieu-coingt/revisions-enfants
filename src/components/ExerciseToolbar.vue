<script setup>
import ActionButton from './ActionButton.vue'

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
    <ActionButton variant="soft-warning" size="xs" @click="$emit('new')">🔄 {{ newLabel }}</ActionButton>
    <ActionButton variant="warning" size="xs" @click="$emit('custom')">✏️ Mode personnalisé</ActionButton>
    <ActionButton variant="soft-primary" size="xs" @click="$emit('restart')">↺ Recommencer</ActionButton>
</template>
