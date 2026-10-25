<script setup>
import { computed } from 'vue'
import AppHeader from './components/AppHeader.vue'
import AppVersion from './components/AppVersion.vue'
import HomeView from './components/HomeView.vue'
import ModeSelectionView from './components/ModeSelectionView.vue'
import DivisionView from './exercises/division/DivisionView.vue'
import RulerView from './exercises/ruler/RulerView.vue'
import SubtractionView from './exercises/subtraction/SubtractionView.vue'
import TablesView from './exercises/tables/TablesView.vue'
import { appState, goTo, resetScore } from './stores/app'

const view = computed(() => appState.view)
</script>

<template>
    <AppHeader :score="appState.score" :show-home="view !== 'home'" @home="goTo('home')" @reset="resetScore" />

    <main class="w-full px-3 sm:px-6 flex-grow pb-12">
        <HomeView v-if="view === 'home'" />
        <ModeSelectionView v-else-if="view === 'modes'" />
        <DivisionView v-else-if="view === 'division'" />
        <RulerView v-else-if="view === 'ruler'" />
        <SubtractionView v-else-if="view === 'subs'" />
    <TablesView v-else-if="view === 'tables'" />
    </main>

    <footer class="w-full px-3 sm:px-6 pb-4 flex justify-start">
        <AppVersion />
    </footer>
</template>
