<script setup>
import ActionButton from './ActionButton.vue'

/** Pavé numérique partagé par les trois exercices. */
const props = defineProps({
    keys: { type: Array, default: () => ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '⌫'] },
})

defineEmits(['key'])
</script>

<template>
    <div class="grid grid-cols-6 gap-2 w-full">
        <ActionButton
            v-for="key in props.keys"
            :key="key"
            variant="keypad"
            size="key"
            @click="$emit('key', key)"
        >{{ key }}</ActionButton>
    </div>
</template>
