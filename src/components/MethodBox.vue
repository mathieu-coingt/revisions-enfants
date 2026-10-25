<script setup>
import IconGlyph from './IconGlyph.vue'

/**
 * Rappel de la méthode de l'exercice.
 *
 * Le bloc est posé dans le slot `#footer` de `ExerciseCard` : la carte gère
 * la largeur pleine (le bandeau va jusqu'au contour de la carte), le
 * composant ne s'occupe que du fond et de la typographie.
 */
defineProps({
    steps: { type: Array, required: true },
    note: { type: String, default: '' },
})
</script>

<template>
    <div class="bg-indigo-100 rounded-b-[1.25rem] px-5 pt-4 pb-5">
        <div class="max-w-[var(--col)] mx-auto">
            <b class="text-lg font-bold text-indigo-700 inline-flex items-center gap-2">
                <IconGlyph name="compass" size-class="w-5 h-5" />
                La méthode
            </b>
            <ol class="list-decimal list-inside mt-2 space-y-1.5 text-base leading-relaxed text-slate-600">
                <li v-for="(step, index) in steps" :key="index" v-html="step"></li>
            </ol>
            <p v-if="note" class="mt-2 text-sm text-slate-500">{{ note }}</p>
        </div>
    </div>
</template>
