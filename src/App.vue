<script setup>
import { computed } from 'vue'
import AppHeader from './components/AppHeader.vue'
import AppVersion from './components/AppVersion.vue'
import ConfettiBurst from './components/ConfettiBurst.vue'
import HomeView from './components/HomeView.vue'
import ModeSelectionView from './components/ModeSelectionView.vue'
import IconGlyph from './components/IconGlyph.vue'
import DivisionView from './exercises/division/DivisionView.vue'
import RulerView from './exercises/ruler/RulerView.vue'
import SubtractionView from './exercises/subtraction/SubtractionView.vue'
import TablesView from './exercises/tables/TablesView.vue'
import { appState, goTo, resetScore } from './stores/app'

const view = computed(() => appState.view)
</script>

<template>
    <AppHeader :score="appState.score" :show-home="view !== 'home'" @home="goTo('home')" @reset="resetScore" />

    <!-- Félicitations : les confettis partent de chaque réussite d'exercice. -->
    <ConfettiBurst />

    <!-- Zone de travail : largeur maximale de 1200 px sur grand écran, afin que
         rien ne s'étire sur un écran large (le contenu garde ses colonnes). -->
    <main class="w-full max-w-[1200px] mx-auto px-3 sm:px-6 flex-grow pb-6 sm:pb-8">
        <HomeView v-if="view === 'home'" />
        <ModeSelectionView v-else-if="view === 'modes'" />
        <DivisionView v-else-if="view === 'division'" />
        <RulerView v-else-if="view === 'ruler'" />
        <SubtractionView v-else-if="view === 'subs'" />
        <TablesView v-else-if="view === 'tables'" />
    </main>

    <!-- Pied de page : même gouttière et même colonne de lecture (46 rem) que
         l'en-tête et les cartes → le numéro de version s'aligne sur le bord
         gauche de la carte. -->
    <footer class="w-full max-w-[1200px] mx-auto px-3 sm:px-6 pb-2 sm:pb-3">
        <div class="w-full max-w-[var(--col)] mx-auto flex justify-start">
            <AppVersion />
        </div>
    </footer>

    <!-- Sur un smartphone en paysage, on invite à tourner l'appareil : l'app
         est pensée pour le portrait. -->
    <div class="rotate-hint" data-testid="rotate-hint">
        <IconGlyph name="rotate-cw" size-class="w-12 h-12" />
        <p class="text-xl font-bold text-center">
            Tourne ton téléphone en portrait pour continuer à réviser.
        </p>
    </div>
</template>
