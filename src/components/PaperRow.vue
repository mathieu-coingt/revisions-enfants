<script setup>
/**
 * Une ligne de la feuille à carreaux.
 *
 * Un item = { col, text, hl, down, w, input, span } :
 *  - col   : colonne de grille (1-based)
 *  - text  : contenu de la case (texte ou HTML)
 *  - hl    : surlignage, down : chiffre abaissé, w : écrit en vert
 *  - shift : 0 de décalage (multiplication posée), écrit en rouge
 *  - input : true → la case est un champ de saisie (rendu via le slot #input)
 *
 * `ul` : ligne de séparation [début, fin] (trait sous le calcul).
 */
defineProps({
    items: { type: Array, default: () => [] },
    ul: { type: Array, default: null },
})
</script>

<template>
    <div class="wrow">
        <div v-if="ul" class="ul" :style="`grid-column:${ul[0]} / ${ul[1] + 1}`"></div>
        <template v-for="(item, index) in items" :key="index">
            <slot v-if="item.input" name="input" :item="item" />
            <div
                v-else
                class="cell"
                :class="{ hl: item.hl, down: item.down, w: item.w, shift: item.shift }"
                :style="`grid-column:${item.col}`"
                v-html="item.text"
            ></div>
        </template>
    </div>
</template>
