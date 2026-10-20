<script setup>
/**
 * Écran générique « Choisis ton niveau » : affiché avant chaque exercice
 * (division, droite graduée, soustraction). Le contenu vient du catalogue
 * `src/exercises/registry.js`.
 */
import { computed, ref } from 'vue'
import ActionButton from './ActionButton.vue'
import FormModal from './FormModal.vue'
import { appState, goTo } from '../stores/app'
import { EXERCISES } from '../exercises/registry'

const customOpen = ref(false)

const exercise = computed(() => EXERCISES[appState.target] || EXERCISES.division)

const startLevel = (level) => {
    exercise.value.startLevel(level.id)
    goTo(exercise.value.view)
}

const startCustom = (values) => {
    const parsed = exercise.value.custom.parse(values)
    customOpen.value = false
    exercise.value.custom.start(parsed)
    goTo(exercise.value.view)
}
</script>

<template>
    <div class="bg-white rounded-3xl shadow-xl p-8 text-center max-w-xl mx-auto border-4 border-[var(--card-border)]">
        <button @click="goTo('home')" class="block mb-3 text-sm text-slate-400 hover:text-indigo-600 font-semibold">🏠 Accueil</button>
        <h2 class="text-3xl font-bold text-indigo-700 mb-4">Choisis ton niveau</h2>
        <p class="text-slate-500 mb-8">{{ exercise.intro }}</p>
        <div class="grid grid-cols-1 gap-4 mb-2">
            <ActionButton
                v-for="level in exercise.levels"
                :key="level.id"
                :variant="level.variant"
                size="tile"
                class="gap-3 flex-wrap"
                @click="startLevel(level)"
            >
                <span>{{ level.label }}</span>
                <span class="text-sm px-2 py-0.5 rounded-lg opacity-80" :class="level.hintClass">{{ level.hint }}</span>
            </ActionButton>
            <ActionButton variant="warning" size="tile" class="gap-3 flex-wrap" @click="customOpen = true">
                <span>✏️ Mode personnalisé</span>
                <span class="text-sm bg-amber-700 px-2 py-0.5 rounded-lg opacity-80">{{ exercise.custom.hint }}</span>
            </ActionButton>
        </div>
    </div>

    <FormModal
        :open="customOpen"
        :title="exercise.custom.title"
        :fields="exercise.custom.fields"
        :validate="exercise.custom.validate"
        @close="customOpen = false"
        @submit="startCustom"
    />
</template>
