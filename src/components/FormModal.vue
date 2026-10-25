<script setup>
import { reactive, watch } from 'vue'
import ModalShell from './ModalShell.vue'
import ActionButton from './ActionButton.vue'
import IconGlyph from './IconGlyph.vue'

/**
 * Modale de formulaire générique (remplace les 2 modales duplications
 * « exercice personnalisé » de l'ancien fichier monolithique).
 *
 * - `fields` : [{ id, label, value, type, inputmode }]
 * - `validate(values)` : retourne un message d'erreur ou null
 */
const props = defineProps({
    open: { type: Boolean, default: false },
    title: { type: String, default: '' },
    fields: { type: Array, default: () => [] },
    validate: { type: Function, default: null },
    submitLabel: { type: String, default: 'C’est parti !' },
})

const emit = defineEmits(['close', 'submit'])

const values = reactive({})
const error = reactive({ message: '' })

const reset = () => {
    props.fields.forEach(field => { values[field.id] = field.value })
    error.message = ''
}

watch(() => props.open, (open) => { if (open) reset() }, { immediate: true })

const submit = () => {
    const message = props.validate ? props.validate({ ...values }) : null
    if (message) {
        error.message = message
        return
    }
    emit('submit', { ...values })
}
</script>

<template>
    <ModalShell :open="open" panel-class="max-w-sm" @close="$emit('close')">
        <h3 class="text-xl font-bold text-amber-700 mb-4">{{ title }}</h3>
        <div class="space-y-4">
            <div v-for="field in fields" :key="field.id">
                <label class="block text-sm font-bold text-slate-600 mb-1">{{ field.label }}</label>
                <input
                    :id="'xm-' + field.id"
                    :type="field.type || 'text'"
                    :inputmode="field.inputmode || 'decimal'"
                    :value="values[field.id]"
                    :placeholder="field.placeholder || ''"
                    style="color:#1e1b4b;background:#fff"
                    class="w-full border-2 border-slate-200 rounded-xl px-4 py-2 font-bold text-lg focus:outline-none focus:border-amber-500"
                    @input="values[field.id] = $event.target.value"
                />
            </div>
            <p v-if="error.message" class="text-sm font-semibold text-rose-600">{{ error.message }}</p>
        </div>
        <div class="flex gap-3 mt-5">
            <ActionButton variant="danger" size="md" grow @click="$emit('close')">
                <IconGlyph name="arrow-left" size-class="w-[18px] h-[18px]" />
                Annuler
            </ActionButton>
            <ActionButton variant="success" size="md" grow @click="submit">
                <IconGlyph name="rocket" size-class="w-[18px] h-[18px]" />
                {{ submitLabel }}
            </ActionButton>
        </div>
    </ModalShell>
</template>
