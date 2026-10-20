<script setup>
/** Consigne de l'exercice (contenu HTML). */
defineProps({
    html: { type: String, default: '' },
})
</script>

<template>
    <div data-testid="instruction" class="mt-4 text-sm leading-relaxed text-slate-600 bg-indigo-50/70 rounded-2xl p-4 border-2 border-indigo-100" v-html="html"></div>
</template>
