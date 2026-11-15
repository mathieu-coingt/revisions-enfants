<script setup>
import { computed } from 'vue'
import ActionButton from './ActionButton.vue'
import IconGlyph from './IconGlyph.vue'
import { openLevelChoice } from '../stores/app'

/**
 * Cartes de l'accueil : 2 par ligne. Si un 5ᵉ exercice est ajouté, il passe
 * seul sur sa ligne et reste centré horizontalement (voir `lastOdd`).
 */
const CARDS = [
    { key: 'add', label: 'Additions posées', icon: 'plus', variant: 'sky', action: () => openLevelChoice('add') },
    { key: 'subs', label: 'Soustractions posées', icon: 'minus', variant: 'warning', action: () => openLevelChoice('subs') },
    { key: 'mul', label: 'Multiplications posées', icon: 'times', variant: 'teal', action: () => openLevelChoice('mul') },
    { key: 'tables', label: 'Tables de multiplication', icon: 'table', variant: 'rose', action: () => openLevelChoice('tables') },
    { key: 'division', label: 'Divisions posées', icon: 'divide', variant: 'primary', action: () => openLevelChoice('division') },
    { key: 'ruler', label: 'Droites graduées', icon: 'ruler', variant: 'success', action: () => openLevelChoice('ruler') },
]

/** true pour la dernière carte quand le nombre total est impair. */
const lastOdd = computed(() => CARDS.length % 2 === 1)
</script>

<template>
    <div class="bg-white rounded-3xl shadow-xl p-5 sm:p-8 text-center border-4 border-[var(--card-border)] w-full max-w-[var(--col)] mx-auto">
        <h2 class="text-2xl sm:text-3xl font-bold text-indigo-700 mb-2">Que veux-tu travailler ?</h2>
        <p class="text-slate-500 mb-6">Choisis un exercice.</p>
        <!-- 2 cartes par ligne -->
        <div class="grid grid-cols-2 gap-3 sm:gap-4">
            <ActionButton
                v-for="(card, index) in CARDS"
                :key="card.key"
                :variant="card.variant"
                size="home"
                :class="lastOdd && index === CARDS.length - 1 ? 'col-span-2 mx-auto w-full max-w-[calc(50%-0.375rem)]' : ''"
                @click="card.action"
            >
                <IconGlyph :name="card.icon" size-class="w-10 h-10 sm:w-12 sm:h-12" />
                <span>{{ card.label }}</span>
            </ActionButton>
        </div>
    </div>
</template>
