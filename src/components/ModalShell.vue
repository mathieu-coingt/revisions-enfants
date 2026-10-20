<script setup>
/** Fond de modale (overlay plein écran + panneau). */
defineProps({
    open: { type: Boolean, default: false },
    panelClass: { type: String, default: '' },
})

defineEmits(['close'])
</script>

<template>
    <Teleport to="body">
        <div
            v-if="open"
            class="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            @click.self="$emit('close')"
        >
            <div class="bg-white rounded-3xl shadow-2xl p-6 w-full border-4 border-amber-200" :class="panelClass">
                <slot />
            </div>
        </div>
    </Teleport>
</template>
