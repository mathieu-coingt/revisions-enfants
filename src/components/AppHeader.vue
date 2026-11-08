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
    <!-- Deux niveaux :
         - le conteneur large reprend exactement la gouttière et la largeur
           maximale de la zone de travail (`main`) ;
         - la rangée utile est limitée à la **colonne de lecture** (46 rem),
           comme les cartes → le logo et la pastille de score sont alignés au
           pixel près sur les bords de la carte (et non sur ceux de l'écran). -->
    <!-- Pas de marge basse ici : l'écart sous l'en-tête est le `padding-top`
         de la zone de travail (`main`) → le défilement va du bas exact de
         l'en-tête jusqu'au haut exact du pied de page. -->
    <!-- `relative z-10` : l'en-tête passe **au-dessus** de la zone de
         travail (`main`, qui défile tout seul) → son ombre reste visible
         pendant le défilement, au lieu d'être masquée par le contenu. -->
    <header class="relative z-10 bg-white shadow-sm py-3 sm:py-4">
        <div class="w-full max-w-[1200px] mx-auto px-3 sm:px-6">
            <div class="w-full max-w-[var(--col)] mx-auto flex flex-wrap gap-2 justify-between items-center">
                <!-- Le logo est un CTA : il ramène toujours à l'accueil.
                     Le bouton est **dans** le titre (un `h1` ne peut pas être
                     dans un `button`) et son nom accessible reste « Révisions ». -->
                <h1 class="m-0">
                    <ActionButton variant="brand" size="logo" data-testid="home-logo" @click="$emit('home')">
                        <AppIcon size-class="w-8 h-8 sm:w-10 sm:h-10" />
                        <span>Révisions</span>
                    </ActionButton>
                </h1>
                <div class="flex items-center gap-2 ml-auto">
                    <ActionButton v-if="showHome" variant="primary" size="sm" class="whitespace-nowrap" @click="$emit('home')">
                        <IconGlyph name="home" size-class="w-4 h-4" />
                        <span class="label-compact">Accueil</span>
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
