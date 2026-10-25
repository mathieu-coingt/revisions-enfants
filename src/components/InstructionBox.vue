<script setup>
/** Consigne de l'exercice (contenu HTML). Typographie `text-base` : même
 *  taille que le retour (`FeedbackBox`) et que la consigne des tables
 *  (`StatusBox`). */
defineProps({
    html: { type: String, default: '' },
})
</script>

<template>
    <div data-testid="instruction" class="mt-4 text-base leading-relaxed text-slate-600 bg-indigo-50/70 rounded-2xl p-4 border-2 border-indigo-100 max-w-[var(--col)] mx-auto" v-html="html"></div>
</template>
