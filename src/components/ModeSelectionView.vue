<script setup>
/**
 * Écran générique « Choisis ton niveau » : affiché avant chaque exercice
 * (division, droite graduée, soustraction). Le contenu vient du catalogue
 * `src/exercises/registry.js`.
 */
import { computed, ref } from 'vue'
import ActionButton from './ActionButton.vue'
import FormModal from './FormModal.vue'
import IconGlyph from './IconGlyph.vue'
import { appState, goTo } from '../stores/app'
import { EXERCISES } from '../exercises/registry'
import { pointsForLevel } from '../lib/score'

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
        <div class="mb-5">
            <span class="inline-flex items-center gap-2 rounded-2xl bg-indigo-100 px-4 py-2 text-lg font-bold text-indigo-700">
                <IconGlyph :name="exercise.icon" size-class="w-6 h-6" />
                {{ exercise.title }}
            </span>
        </div>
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
                <IconGlyph name="dot" size-class="w-4 h-4" />
                <span>{{ level.label }}</span>
                <span class="text-sm px-2 py-0.5 rounded-lg opacity-80" :class="level.hintClass">{{ level.hint }}</span>
                <span class="inline-flex items-center gap-1 text-sm font-bold px-2 py-0.5 rounded-lg bg-slate-800 text-amber-300">
                    <IconGlyph name="trophy" size-class="w-3.5 h-3.5" />
                    +{{ pointsForLevel(level.id) }} points
                </span>
            </ActionButton>
            <ActionButton variant="warning" size="tile" class="gap-3 flex-wrap" @click="customOpen = true">
                <span class="inline-flex items-center gap-2">
                    <IconGlyph name="pencil" size-class="w-4 h-4" />
                    Mode personnalisé
                </span>
                <span class="text-sm bg-amber-700 px-2 py-0.5 rounded-lg opacity-80">{{ exercise.custom.hint }}</span>
                <span class="inline-flex items-center gap-1 text-sm font-bold px-2 py-0.5 rounded-lg bg-slate-800 text-amber-300">
                    <IconGlyph name="trophy" size-class="w-3.5 h-3.5" />
                    +{{ pointsForLevel('perso') }} points
                </span>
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
