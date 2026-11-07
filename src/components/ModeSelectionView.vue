<script setup>
/**
 * Écran générique de préparation d'un exercice : affiché avant chaque
 * exercice (division, droite graduée, soustraction, addition, tables de multiplication).
 *
 * Le contenu vient du catalogue `src/exercises/registry.js` :
 * - `sections` : groupes de choix (ex. « toutes les tables » / « une table »)
 * - `levels`   : niveaux (barème, durée…) — `startLevel(level.id, selection)`
 * - `custom`   : formulaire « mode personnalisé » (optionnel)
 */
import { computed, reactive, ref, watch } from 'vue'
import ActionButton from './ActionButton.vue'
import FormModal from './FormModal.vue'
import IconGlyph from './IconGlyph.vue'
import { appState, goTo } from '../stores/app'
import { EXERCISES } from '../exercises/registry'
import { pointsForLevel } from '../lib/score'

const customOpen = ref(false)

const exercise = computed(() => EXERCISES[appState.target] || EXERCISES.division)

/** Choix retenus dans les sections (ex. { tables: 'one', table: '7' }). */
const selection = reactive({})

/** Remet les sections à leur valeur par défaut (1re option). */
const resetSelection = () => {
    Object.keys(selection).forEach((key) => delete selection[key])
    for (const section of exercise.value.sections || []) {
        const first = section.options[0]
        if (!first) continue
        selection[section.id] = first.id
        if (first.children) selection[first.children.id] = first.children.options[0]?.id
    }
}

watch(() => appState.target, resetSelection, { immediate: true })

/** Sous-groupe de choix révélé par l'option sélectionnée. */
const childrenOf = (section) => {
    const selected = section.options.find((option) => option.id === selection[section.id])
    return selected?.children || null
}

/** Choisit une option (et réinitialise son sous-groupe). */
const select = (section, option) => {
    selection[section.id] = option.id
    if (option.children) selection[option.children.id] = option.children.options[0]?.id
}

const startLevel = (level) => {
    exercise.value.startLevel(level.id, { ...selection })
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
    <div class="bg-white rounded-3xl shadow-xl p-5 sm:p-8 text-center w-full max-w-[var(--col)] mx-auto border-4 border-[var(--card-border)]">
        <div class="mb-5">
            <span class="inline-flex items-center gap-2 rounded-2xl bg-indigo-100 px-4 py-2 text-base sm:text-lg font-bold text-indigo-700">
                <IconGlyph :name="exercise.icon" size-class="w-6 h-6" />
                {{ exercise.title }}
            </span>
        </div>
        <h2 class="text-2xl sm:text-3xl font-bold text-indigo-700 mb-4">{{ exercise.setupTitle || 'Choisis ton niveau' }}</h2>
        <p class="text-slate-500 mb-6 sm:mb-8">{{ exercise.intro }}</p>

        <!-- Sections de choix (optionnelles) -->
        <div v-for="section in exercise.sections || []" :key="section.id" class="mb-6">
            <h3 class="text-lg font-bold text-slate-700 mb-3">{{ section.title }}</h3>
            <div class="grid grid-cols-1 gap-3">
                <ActionButton
                    v-for="option in section.options"
                    :key="option.id"
                    :variant="selection[section.id] === option.id ? 'primary' : 'soft-primary'"
                    size="md"
                    class="gap-2 flex-wrap"
                    @click="select(section, option)"
                >
                    <!-- Icône propre à l'option (ex. « random ») ou pastille de
                         sélection ; la coche signale l'option retenue. -->
                    <IconGlyph
                        v-if="option.icon"
                        :name="option.icon"
                        size-class="w-5 h-5"
                    />
                    <IconGlyph
                        v-else
                        :name="selection[section.id] === option.id ? 'check-solid' : 'dot'"
                        size-class="w-4 h-4"
                    />
                    <span>{{ option.label }}</span>
                    <IconGlyph
                        v-if="option.icon && selection[section.id] === option.id"
                        name="check-solid"
                        size-class="w-4 h-4"
                    />
                    <span class="text-sm bg-indigo-100 px-2 py-0.5 rounded-lg text-indigo-700 opacity-90">{{ option.hint }}</span>
                </ActionButton>
            </div>

            <!-- Sous-choix (ex. « Quelle table ? ») -->
            <div v-if="childrenOf(section)" class="mt-4">
                <h4 class="text-sm font-bold text-slate-600 mb-2">{{ childrenOf(section).title }}</h4>
                <div
                    class="grid gap-2"
                    :style="{ gridTemplateColumns: `repeat(${childrenOf(section).columns || 3}, minmax(0, 1fr))` }"
                >
                    <ActionButton
                        v-for="child in childrenOf(section).options"
                        :key="child.id"
                        :variant="selection[childrenOf(section).id] === child.id ? 'primary' : 'soft-primary'"
                        size="cell"
                        :aria-label="child.label"
                        @click="selection[childrenOf(section).id] = child.id"
                    >
                        <span v-if="child.small" class="text-xs uppercase tracking-wide opacity-80">{{ child.small }}</span>
                        <span v-if="child.big" class="text-3xl font-bold leading-none">{{ child.big }}</span>
                        <span v-else>{{ child.label }}</span>
                    </ActionButton>
                </div>
            </div>
        </div>

        <!-- Niveaux -->
        <div v-if="exercise.levels && exercise.levels.length">
            <h3 v-if="exercise.levelsTitle" class="text-lg font-bold text-slate-700 mb-3">{{ exercise.levelsTitle }}</h3>
            <div class="grid grid-cols-1 gap-4" data-testid="levels">
                <ActionButton
                    v-for="level in exercise.levels"
                    :key="level.id"
                    :variant="level.variant"
                    size="tile"
                    class="gap-3 flex-wrap"
                    @click="startLevel(level)"
                >
                    <IconGlyph :name="level.icon || 'dot'" size-class="w-6 h-6" />
                    <span>{{ level.label }}</span>
                    <span class="text-sm px-2 py-0.5 rounded-lg opacity-80" :class="level.hintClass">{{ level.hint }}</span>
                    <span class="inline-flex items-center gap-1 text-sm font-bold px-2 py-0.5 rounded-lg bg-slate-800 text-amber-300">
                        <IconGlyph name="trophy" size-class="w-3.5 h-3.5" />
                        +{{ pointsForLevel(level.id, appState.target) }} points
                    </span>
                </ActionButton>
            </div>
        </div>

        <!-- Mode personnalisé (optionnel) : même écart (gap-4 = mt-4) que
             entre deux niveaux, et aucune marge basse (le padding de la carte
             suffit). -->
        <div
            v-if="exercise.custom"
            class="grid grid-cols-1"
            :class="{ 'mt-4': exercise.levels && exercise.levels.length }"
            data-testid="custom-level"
        >
            <ActionButton variant="purple" size="tile" class="gap-3 flex-wrap" @click="customOpen = true">
                <span class="inline-flex items-center gap-2">
                    <IconGlyph name="pencil" size-class="w-4 h-4" />
                    Mode personnalisé
                </span>
                <span class="text-sm bg-purple-800 px-2 py-0.5 rounded-lg opacity-80">{{ exercise.custom.hint }}</span>
                <span class="inline-flex items-center gap-1 text-sm font-bold px-2 py-0.5 rounded-lg bg-slate-800 text-amber-300">
                    <IconGlyph name="trophy" size-class="w-3.5 h-3.5" />
                    +{{ pointsForLevel('perso') }} points
                </span>
            </ActionButton>
        </div>
    </div>

    <FormModal
        v-if="exercise.custom"
        :open="customOpen"
        :title="exercise.custom.title"
        :fields="exercise.custom.fields"
        :validate="exercise.custom.validate"
        @close="customOpen = false"
        @submit="startCustom"
    />
</template>
