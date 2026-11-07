<script setup>
import { computed, ref } from 'vue'
import ExerciseCard from '../../components/ExerciseCard.vue'
import ExerciseToolbar from '../../components/ExerciseToolbar.vue'
import ActionBar from '../../components/ActionBar.vue'
import ActionButton from '../../components/ActionButton.vue'
import IconGlyph from '../../components/IconGlyph.vue'
import StepChips from '../../components/StepChips.vue'
import InstructionBox from '../../components/InstructionBox.vue'
import FeedbackBox from '../../components/FeedbackBox.vue'
import Keypad from '../../components/Keypad.vue'
import MethodBox from '../../components/MethodBox.vue'
import FormModal from '../../components/FormModal.vue'
import PaperSheet from '../../components/PaperSheet.vue'
import PaperRow from '../../components/PaperRow.vue'
import { appState } from '../../stores/app'
import { useKeypad } from '../../lib/useKeypad'
import { useViewportWidth } from '../../lib/useViewport'
import { computeCellWidth, availablePaperWidth } from '../../lib/paper'
import * as addition from './state'
import { customFields, parseCustom, validateCustom } from './custom'

const STEP_LABELS = ['1 · Calcule', '2 · Retenue']

const METHOD_STEPS = [
    'On commence par la <b>droite</b> (les unités).',
    '<b>Additionne</b> les chiffres de la colonne, sans oublier la <b>retenue</b>.',
    'Si tu trouves <b>10 ou plus</b>, écris le chiffre des unités et <b>retiens 1</b> en haut de la colonne suivante.',
    'Passe à la colonne de gauche, jusqu’à la dernière.',
]

const BADGES = { facile: 'Facile', moyen: 'Moyen', difficile: 'Difficile' }

const Ad = addition.state
const customOpen = ref(false)
const viewportWidth = useViewportWidth()

const paper = computed(() => addition.paper())
const instruction = computed(() => addition.instruction())
const badge = computed(() => (Ad.custom ? 'Perso' : BADGES[Ad.lv]))

const cellWidth = computed(() => {
    const available = availablePaperWidth(viewportWidth.value)
    return computeCellWidth(available, paper.value.columnsCount, { min: available < 420 ? 24 : 30 })
})

const startCustomAddition = (values) => {
    customOpen.value = false
    addition.startCustom(parseCustom(values))
    appState.view = 'add'
}

useKeypad({
    isActive: () => appState.view === 'add' && !customOpen.value,
    onDigit: addition.keyIn,
    onDelete: () => addition.keyIn('⌫'),
    onEnter: addition.check,
})
</script>

<template>
    <ExerciseCard :badge="badge">
        <template #toolbar>
            <ExerciseToolbar
                new-label="Nouvelle addition"
                @new="addition.newAddition"
                @custom="customOpen = true"
                @secondary="addition.restart"
            />
        </template>

        <StepChips :labels="STEP_LABELS" :current="Ad.ph === 'r' ? 0 : 1" :done="Ad.done" />

        <div class="overflow-x-auto pb-1">
            <div class="flex justify-center min-w-max">
                <PaperSheet :cell-width="cellWidth" :columns="paper.columnsCount">
                    <PaperRow v-for="(row, index) in paper.rows" :key="index" :items="row.items" :ul="row.ul">
                        <template #input="{ item }">
                            <div class="cin" :style="`grid-column:${item.col}`">
                                <span>{{ item.text }}</span><i class="caret"></i>
                            </div>
                        </template>
                    </PaperRow>
                </PaperSheet>
            </div>
        </div>

        <InstructionBox :html="instruction" />
        <FeedbackBox :msg="Ad.msg" />

        <div v-show="Ad.ph === 'r' && !Ad.done" class="mt-3">
            <Keypad @key="addition.keyIn" />
        </div>

        <ActionBar>
            <template v-if="Ad.done">
                <ActionButton variant="success" size="lg" grow @click="addition.newAddition">
                    <IconGlyph name="rocket" size-class="w-5 h-5" />
                    Encore une addition
                </ActionButton>
            </template>
            <template v-else-if="Ad.ph === 'c'">
                <ActionButton variant="warning" size="lg" grow @click="addition.choice(true)">
                    <IconGlyph name="plus" size-class="w-5 h-5" />
                    Oui, je retiens 1
                </ActionButton>
                <ActionButton variant="success" size="lg" grow @click="addition.choice(false)">
                    <IconGlyph name="check" size-class="w-5 h-5" />
                    Non, pas de retenue
                </ActionButton>
            </template>
            <template v-else>
                <ActionButton variant="validate" size="md" grow @click="addition.check">
                    <IconGlyph name="check-solid" size-class="w-[18px] h-[18px]" />
                    Valider
                </ActionButton>
                <ActionButton variant="soft-warning" size="md" @click="addition.showHint">
                    <IconGlyph name="lightbulb" size-class="w-[18px] h-[18px]" />
                    <span class="label-compact">Indice</span>
                </ActionButton>
            </template>
        </ActionBar>

        <template #footer>
            <MethodBox :steps="METHOD_STEPS" />
        </template>

        <FormModal
            :open="customOpen"
            title="Créer ton addition"
            :fields="customFields"
            :validate="validateCustom"
            @close="customOpen = false"
            @submit="startCustomAddition"
        />
    </ExerciseCard>
</template>
