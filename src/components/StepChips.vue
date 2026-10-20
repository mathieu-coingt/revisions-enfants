<script setup>
/** Pastilles d'étapes (progression de l'exercice). */
const props = defineProps({
    labels: { type: Array, required: true },
    current: { type: Number, default: 0 },
    done: { type: Boolean, default: false },
})

const stateClass = (index) => {
    if (props.done || index < props.current) return 'bg-emerald-100 text-emerald-700'
    if (index === props.current) return 'bg-indigo-600 text-white'
    return 'bg-slate-100 text-slate-400'
}
</script>

<template>
    <div class="flex flex-wrap items-center gap-2 mb-3">
        <span v-for="(label, index) in labels" :key="label" class="px-3 py-1 rounded-full text-xs font-bold" :class="stateClass(index)">{{ label }}</span>
    </div>
</template>
