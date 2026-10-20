<script setup>
/**
 * Coquille commune des exercices : carte blanche, barre d'outils (boutons + badge)
 * et zone de contenu.
 */
defineProps({
    badge: { type: String, default: '' },
    showToolbar: { type: Boolean, default: true },
})
</script>

<template>
    <section class="bg-white rounded-3xl shadow-xl p-5 border-4 border-[var(--card-border)]">
        <div v-if="badge || (showToolbar && $slots.toolbar)" class="flex flex-wrap gap-2 items-center mb-3">
            <template v-if="showToolbar"><slot name="toolbar" /></template>
            <span v-if="badge" class="ml-auto bg-indigo-100 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full uppercase">{{ badge }}</span>
        </div>
        <slot />

        <!-- Pied de carte « pleine largeur » : le contenu va jusqu'au contour
             de la carte (utilisé par le bandeau « 🧭 La méthode »). -->
        <div v-if="$slots.footer" class="-mx-5 -mb-5 mt-5">
            <slot name="footer" />
        </div>
    </section>
</template>
