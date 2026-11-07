<script setup>
import ActionButton from './ActionButton.vue'
import IconGlyph from './IconGlyph.vue'

/**
 * Barre d'outils standard d'un exercice :
 * « Nouvel exercice », « Mode personnalisé », puis une action secondaire.
 * Le bouton « Mode personnalisé » reprend le libellé et la couleur violette
 * (`purple`) de l'écran « Choisis ton niveau » — distincte de l'orange du
 * niveau « Difficile ».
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
        <span class="label-compact">{{ newLabel }}</span>
    </ActionButton>
    <ActionButton v-if="showCustom" variant="purple" size="xs" @click="$emit('custom')">
        <IconGlyph name="pencil" size-class="w-3.5 h-3.5" />
        <span class="label-compact">Mode personnalisé</span>
    </ActionButton>
    <!-- L'action secondaire est un CTA : indigo plein, pour ne pas ressembler
         à la pastille de niveau (indigo clair) ni aux boutons orange. -->
    <ActionButton variant="primary" size="xs" @click="$emit('secondary')">
        <IconGlyph :name="secondaryIcon" size-class="w-3.5 h-3.5" />
        <span class="label-compact">{{ secondaryLabel }}</span>
    </ActionButton>
</template>
