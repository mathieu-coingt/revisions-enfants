<script setup>
/**
 * Modale de confirmation générique (oui / non).
 * Réutilisée pour toute action destructive (ex. réinitialiser le score).
 */
import ModalShell from './ModalShell.vue'
import ActionButton from './ActionButton.vue'
import IconGlyph from './IconGlyph.vue'

defineProps({
    open: { type: Boolean, default: false },
    title: { type: String, default: 'Confirmer' },
    message: { type: String, default: '' },
    confirmLabel: { type: String, default: 'Confirmer' },
    cancelLabel: { type: String, default: 'Annuler' },
    confirmVariant: { type: String, default: 'success' },
    cancelVariant: { type: String, default: 'danger' },
})

defineEmits(['close', 'confirm'])
</script>

<template>
    <ModalShell :open="open" panel-class="max-w-md border-amber-200" @close="$emit('close')">
        <h3 class="text-xl font-bold text-indigo-700 mb-3">{{ title }}</h3>
        <p v-if="message" class="text-slate-600 mb-6">{{ message }}</p>
        <slot />
        <div class="flex flex-wrap gap-3 justify-end">
            <ActionButton :variant="cancelVariant" size="md" @click="$emit('close')">
                <IconGlyph name="arrow-left" size-class="w-[18px] h-[18px]" />
                {{ cancelLabel }}
            </ActionButton>
            <ActionButton :variant="confirmVariant" size="md" @click="$emit('confirm')">
                <IconGlyph name="circle-check" size-class="w-[18px] h-[18px]" />
                {{ confirmLabel }}
            </ActionButton>
        </div>
    </ModalShell>
</template>
