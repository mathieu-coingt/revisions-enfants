<script setup>
import { computed } from 'vue'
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
import PaperSheet from '../../components/PaperSheet.vue'
import PaperRow from '../../components/PaperRow.vue'
import { appState, openLevelChoice } from '../../stores/app'
import { useKeypad } from '../../lib/useKeypad'
import { useViewportWidth } from '../../lib/useViewport'
import { computeCellWidth, availablePaperWidth } from '../../lib/paper'
import { levelBadge } from '../../lib/levels'
import * as multiplication from './state'

const METHOD_STEPS = [
    'Multiplie chaque chiffre du haut par le chiffre des <b>unités</b> du bas, en commençant par la <b>droite</b>.',
    'Si tu trouves <b>10 ou plus</b>, écris le chiffre des unités et <b>retiens</b> les dizaines pour le chiffre suivant.',
    'Pour le chiffre des <b>dizaines</b> du bas, décale la ligne : écris d’abord un <b>0</b> à droite (deux 0 pour les centaines).',
    'Pour finir, <b>additionne</b> les lignes.',
]

const M = multiplication.state
const viewportWidth = useViewportWidth()

const paper = computed(() => multiplication.paper())
const instruction = computed(() => multiplication.instruction())
const badge = computed(() => levelBadge(M.lv, M.custom))

/** Une étape de multiplication par ligne, puis l'addition (s'il y a plusieurs lignes). */
const stepLabels = computed(() => {
    const labels = M.lines.map((line, index) => (M.lines.length > 1
        ? `${index + 1} · × ${line.digit}`
        : '1 · Multiplie'))
    if (M.sumCols.length) labels.push(`${labels.length + 1} · Additionne`)
    return labels
})
const currentStep = computed(() => (M.ph === 'm' ? M.li : M.lines.length))

const cellWidth = computed(() => {
    const available = availablePaperWidth(viewportWidth.value)
    return computeCellWidth(available, paper.value.columnsCount, { min: available < 420 ? 24 : 30 })
})

useKeypad({
    isActive: () => appState.view === 'mul',
    onDigit: multiplication.keyIn,
    onDelete: () => multiplication.keyIn('⌫'),
    onEnter: multiplication.check,
})
</script>

<template>
    <ExerciseCard :badge="badge">
        <template #toolbar>
            <ExerciseToolbar
                new-label="Nouvelle multiplication"
                @new="multiplication.newMultiplication"
                @levels="openLevelChoice('mul')"
                @restart="multiplication.restart"
            />
        </template>

        <StepChips :labels="stepLabels" :current="currentStep" :done="M.done" />

        <div class="overflow-x-auto pb-1">
            <div class="flex justify-center min-w-max">
                <PaperSheet :cell-width="cellWidth" :columns="paper.columnsCount">
                    <PaperRow v-for="(row, index) in paper.rows" :key="index" :items="row.items" :ul="row.ul">
                        <template #input="{ item }">
                            <div class="cin" :class="{ shift: item.shift }" :style="`grid-column:${item.col}`">
                                <span>{{ item.text }}</span><i class="caret"></i>
                            </div>
                        </template>
                    </PaperRow>
                </PaperSheet>
            </div>
        </div>

        <InstructionBox :html="instruction" />
        <FeedbackBox :msg="M.msg" />

        <div v-show="!M.done" class="mt-3">
            <Keypad @key="multiplication.keyIn" />
        </div>

        <ActionBar>
            <template v-if="M.done">
                <ActionButton variant="success" size="lg" grow @click="multiplication.newMultiplication">
                    <IconGlyph name="rocket" size-class="w-5 h-5" />
                    Encore une multiplication
                </ActionButton>
            </template>
            <template v-else>
                <ActionButton variant="validate" size="md" grow @click="multiplication.check">
                    <IconGlyph name="check-solid" size-class="w-[18px] h-[18px]" />
                    Valider
                </ActionButton>
                <ActionButton variant="soft-warning" size="md" @click="multiplication.showHint">
                    <IconGlyph name="lightbulb" size-class="w-[18px] h-[18px]" />
                    <span class="label-compact">Indice</span>
                </ActionButton>
            </template>
        </ActionBar>

        <template #footer>
            <MethodBox :steps="METHOD_STEPS" />
        </template>
    </ExerciseCard>
</template>
