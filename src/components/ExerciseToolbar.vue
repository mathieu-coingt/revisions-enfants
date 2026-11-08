<script setup>
import ActionButton from './ActionButton.vue'
import IconGlyph from './IconGlyph.vue'

/**
 * Barre d'outils standard d'un exercice :
 * « Nouvel exercice », « Recommencer » (optionnel), puis « Changer de niveau ».
 *
 * Il n'y a plus de « Mode personnalisé » dans un exercice : il se choisit
 * sur l'écran « Choisis ton niveau », que « Changer de niveau » rouvre.
 * « Changer de niveau » est le CTA de la barre (indigo plein, comme dans le
 * jeu de tables) ; « Recommencer » est en gris pour ne pas lui faire concurrence.
 */
defineProps({
    newLabel: { type: String, default: 'Nouvel exercice' },
    /** le jeu de tables n'a pas de « Recommencer » (doublon de « Nouvelle partie ») */
    showRestart: { type: Boolean, default: true },
})

defineEmits(['new', 'restart', 'levels'])
</script>

<template>
    <ActionButton variant="soft-warning" size="xs" @click="$emit('new')">
        <IconGlyph name="rotate-cw" size-class="w-3.5 h-3.5" />
        <span class="label-compact">{{ newLabel }}</span>
    </ActionButton>
    <ActionButton v-if="showRestart" variant="neutral" size="xs" @click="$emit('restart')">
        <IconGlyph name="rotate-ccw" size-class="w-3.5 h-3.5" />
        <span class="label-compact">Recommencer</span>
    </ActionButton>
    <!-- CTA : indigo plein, pour ne pas ressembler à la pastille de niveau
         (indigo clair) ni aux boutons orange. -->
    <ActionButton variant="primary" size="xs" @click="$emit('levels')">
        <IconGlyph name="bars" size-class="w-3.5 h-3.5" />
        <span class="label-compact">Changer de niveau</span>
    </ActionButton>
</template>
