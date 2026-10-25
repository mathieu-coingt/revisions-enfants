<script setup>
import { computed } from 'vue'
import ModalShell from './ModalShell.vue'
import ActionButton from './ActionButton.vue'
import IconGlyph from './IconGlyph.vue'

/** Table de multiplication du diviseur (aide à la division posée). */
const props = defineProps({
    open: { type: Boolean, default: false },
    divisor: { type: Number, default: 0 },
})

defineEmits(['close'])

/** Les 9 premiers produits : 3 lignes de 3. */
const rows = computed(() => Array.from({ length: 9 }, (_, index) => index + 1))
/** Le × 10, affiché seul et centré sous la grille. */
const last = computed(() => 10)
</script>

<template>
    <ModalShell :open="open" panel-class="w-full max-w-xl border-4 border-indigo-100" @close="$emit('close')">
        <h3 class="text-lg font-bold text-slate-700 mb-3 flex items-center justify-between flex-wrap gap-2">
            <span class="inline-flex items-center gap-2">
                <IconGlyph name="multiplication" size-class="w-5 h-5" />
                Table d’aide
            </span>
            <span class="text-lg text-indigo-600 font-bold bg-indigo-50 px-3 py-1.5 rounded-xl">Table de {{ divisor }}</span>
        </h3>
        <div class="grid grid-cols-3 gap-2 text-center">
            <div
                v-for="row in rows"
                :key="row"
                class="p-3 rounded-xl bg-indigo-50 text-slate-700 font-bold font-mono leading-tight"
            >
                <div class="text-2xl whitespace-nowrap">{{ row }} × {{ divisor }}</div>
                <div class="text-2xl text-indigo-600 whitespace-nowrap">= {{ row * divisor }}</div>
            </div>
        </div>
        <div class="flex justify-center mt-2">
            <div class="p-3 rounded-xl bg-indigo-50 text-slate-700 font-bold font-mono leading-tight">
                <div class="text-2xl whitespace-nowrap">{{ last }} × {{ divisor }}</div>
                <div class="text-2xl text-indigo-600 whitespace-nowrap">= {{ last * divisor }}</div>
            </div>
        </div>
        <ActionButton variant="primary" size="md" grow class="mt-4" @click="$emit('close')">
            <IconGlyph name="circle-x" size-class="w-[18px] h-[18px]" />
            Fermer
        </ActionButton>
    </ModalShell>
</template>
