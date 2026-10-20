<script setup>
/**
 * En-tête de l'application : titre, lien « Accueil » et score.
 * Le score est un bouton (CTA) : un clic ouvre la confirmation de remise à zéro.
 */
import { ref } from 'vue'
import ActionButton from './ActionButton.vue'
import ConfirmModal from './ConfirmModal.vue'

defineProps({
    score: { type: Number, default: 0 },
    showHome: { type: Boolean, default: false },
})

const emit = defineEmits(['home', 'reset'])

const confirmOpen = ref(false)

const confirmReset = () => {
    confirmOpen.value = false
    emit('reset')
}
</script>

<template>
    <header class="bg-white shadow-sm py-4 px-6 mb-6">
        <div class="w-full flex flex-wrap gap-2 justify-between items-center">
            <div class="flex items-center space-x-3">
                <span class="text-3xl">📐</span>
                <h1 class="text-xl sm:text-2xl font-bold text-indigo-600">Révisions CM1 - CM2</h1>
            </div>
            <ActionButton v-if="showHome" variant="primary" size="sm" class="ml-auto mr-1 whitespace-nowrap" @click="$emit('home')">🏠 Accueil</ActionButton>
            <ActionButton
                variant="soft-warning"
                size="sm"
                class="whitespace-nowrap"
                title="Réinitialiser le score"
                :aria-label="`Score : ${score} points. Cliquer pour réinitialiser le score.`"
                @click="confirmOpen = true"
            >
                ⭐ {{ score }}&nbsp;points
            </ActionButton>
        </div>
    </header>

    <ConfirmModal
        :open="confirmOpen"
        title="Réinitialiser le score ?"
        :message="`Tu as ${score} points. Veux-tu vraiment repartir de zéro ?`"
        confirm-label="✔︎ Remettre à 0"
        @close="confirmOpen = false"
        @confirm="confirmReset"
    />
</template>
