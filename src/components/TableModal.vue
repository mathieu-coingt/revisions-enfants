<script setup>
import { computed } from 'vue'
import ModalShell from './ModalShell.vue'
import ActionButton from './ActionButton.vue'

/** Table de multiplication du diviseur (aide à la division posée). */
const props = defineProps({
    open: { type: Boolean, default: false },
    divisor: { type: Number, default: 0 },
})

defineEmits(['close'])

const rows = computed(() => Array.from({ length: 10 }, (_, index) => index + 1))
</script>

<template>
    <ModalShell :open="open" panel-class="w-full max-w-md border-4 border-indigo-100" @close="$emit('close')">
        <h3 class="text-lg font-bold text-slate-700 mb-2 flex items-center justify-between">
            <span>📚 Table d’aide</span>
            <span class="text-xs text-indigo-600 font-bold bg-indigo-50 px-2 py-1 rounded">Table de {{ divisor }}</span>
        </h3>
        <div class="grid grid-cols-2 sm:grid-cols-5 gap-1 text-sm font-mono text-center">
            <div v-for="row in rows" :key="row" class="p-1 rounded bg-indigo-50 text-slate-600">{{ row }} × {{ divisor }} = {{ row * divisor }}</div>
        </div>
        <ActionButton variant="primary" size="md" grow class="mt-4" @click="$emit('close')">Fermer</ActionButton>
    </ModalShell>
</template>
