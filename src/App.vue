<script setup>
import { computed, ref, watch } from 'vue'
import AppHeader from './components/AppHeader.vue'
import AppVersion from './components/AppVersion.vue'
import ConfettiBurst from './components/ConfettiBurst.vue'
import HomeView from './components/HomeView.vue'
import ModeSelectionView from './components/ModeSelectionView.vue'
import IconGlyph from './components/IconGlyph.vue'
import DivisionView from './exercises/division/DivisionView.vue'
import RulerView from './exercises/ruler/RulerView.vue'
import SubtractionView from './exercises/subtraction/SubtractionView.vue'
import AdditionView from './exercises/addition/AdditionView.vue'
import MultiplicationView from './exercises/multiplication/MultiplicationView.vue'
import TablesView from './exercises/tables/TablesView.vue'
import { appState, goTo, resetScore } from './stores/app'

const view = computed(() => appState.view)

/**
 * Zone de travail : c'est elle qui défile (la coquille de l'application a
 * la hauteur de l'écran, l'en-tête et le pied de page restent visibles).
 * `min-h-0` est indispensable : sans lui, un élément flex refuse de
 * rétrécir sous la taille de son contenu et la zone défile de la page
 * entière au lieu de défiler toute seule.
 */
const mainRef = ref(null)

/** Chaque nouvelle vue repart du haut (le défilement interne est conservé). */
watch(view, () => {
    mainRef.value?.scrollTo({ top: 0 })
})
</script>

<template>
    <AppHeader :score="appState.score" :show-home="view !== 'home'" @home="goTo('home')" @reset="resetScore" />

    <!-- Félicitations : les confettis partent de chaque réussite d'exercice. -->
    <ConfettiBurst />

    <!-- Zone de travail : largeur maximale de 1200 px sur grand écran, afin que
         rien ne s'étire sur un écran large (le contenu garde ses colonnes).
         Elle défile toute seule (`overflow-y-auto`) : le pied de page reste
         affiché en bas de l'écran. Le `pt-4 sm:pt-6` est l'écart sous
         l'en-tête (l'ancienne marge basse du header) : il est **interne** au
         défilement, qui va donc du bas exact de l'en-tête au haut exact du
         pied de page. -->
    <main ref="mainRef" class="w-full max-w-[1200px] mx-auto px-3 sm:px-6 flex-grow min-h-0 overflow-y-auto pt-4 sm:pt-6 pb-6 sm:pb-8">
        <HomeView v-if="view === 'home'" />
        <ModeSelectionView v-else-if="view === 'modes'" />
        <DivisionView v-else-if="view === 'division'" />
        <RulerView v-else-if="view === 'ruler'" />
        <SubtractionView v-else-if="view === 'subs'" />
        <AdditionView v-else-if="view === 'add'" />
        <MultiplicationView v-else-if="view === 'mul'" />
        <TablesView v-else-if="view === 'tables'" />
    </main>

    <!-- Pied de page : même gouttière et même colonne de lecture (46 rem) que
         l'en-tête et les cartes → le numéro de version est **centré** dans
         cette colonne (donc centré dans l'écran). Le retrait vertical est
         **symétrique** (3 px mobile / 5 px tablette / 8 px desktop). -->
    <footer class="w-full max-w-[1200px] mx-auto px-3 sm:px-6 py-[3px] sm:py-[5px] lg:py-2">
        <div class="w-full max-w-[var(--col)] mx-auto flex justify-center">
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
