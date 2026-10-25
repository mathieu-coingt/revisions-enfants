<script setup>
/**
 * En-tête de l'application : icône, titre, lien « Accueil », thème et score.
 * Le score est un bouton (CTA) : un clic ouvre la confirmation de remise à zéro.
 */
import { ref } from 'vue'
import ActionButton from './ActionButton.vue'
import AppIcon from './AppIcon.vue'
import ConfirmModal from './ConfirmModal.vue'
import IconGlyph from './IconGlyph.vue'
import ThemeToggle from './ThemeToggle.vue'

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
                <AppIcon size-class="w-9 h-9 sm:w-10 sm:h-10" />
                <h1 class="text-xl sm:text-2xl font-bold text-indigo-600">Révisions</h1>
            </div>
            <div class="flex items-center gap-2 ml-auto">
                <ActionButton v-if="showHome" variant="primary" size="sm" class="whitespace-nowrap" @click="$emit('home')">
                    <IconGlyph name="home" size-class="w-4 h-4" />
                    Accueil
                </ActionButton>
                <ThemeToggle />
                <ActionButton
                    variant="soft-warning"
                    size="sm"
                    class="header-score whitespace-nowrap"
                    title="Réinitialiser le score"
                    :aria-label="`Score : ${score} points. Cliquer pour réinitialiser le score.`"
                    @click="confirmOpen = true"
                >
                    <IconGlyph name="trophy" size-class="w-5 h-5" />
                    {{ score }}&nbsp;points
                </ActionButton>
            </div>
        </div>
    </header>

    <ConfirmModal
        :open="confirmOpen"
        title="Réinitialiser le score ?"
        :message="`Tu as ${score} points. Veux-tu vraiment repartir de zéro ?`"
        confirm-label="Remettre à 0"
        @close="confirmOpen = false"
        @confirm="confirmReset"
    />
</template>
