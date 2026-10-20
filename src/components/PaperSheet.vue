<script setup>
/**
 * Feuille à carreaux : le cadre papier (division posée / soustraction posée).
 * Le contenu de gauche contient les lignes, la colonne de droite (optionnelle)
 * reçoit le diviseur et le quotient.
 */
defineProps({
    cellWidth: { type: Number, required: true },
    columns: { type: Number, required: true },
    /** largeur de la colonne de droite (en cases) */
    rowsCount: { type: Number, default: null },
})
</script>

<template>
    <div
        class="paper mx-auto"
        :style="`--cw:${cellWidth}px;--cols:${columns};--rc:${rowsCount ?? columns}`"
    >
        <div class="flex items-stretch">
            <div class="left">
                <slot />
            </div>
            <div v-if="$slots.right" class="right">
                <slot name="right" />
            </div>
        </div>
    </div>
</template>
