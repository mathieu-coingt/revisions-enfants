<script setup>
/**
 * Exercice « tables de multiplication » : jeu chronométré.
 *
 * - Phase `play` : une multiplication est proposée, l'enfant saisit sa
 *   réponse au pavé numérique (ou au clavier physique). Les mauvaises
 *   réponses sont mémorisées et affichées en rouge ; une bonne réponse
 *   déclenche un « bounce » puis le passage automatique à la suivante.
 * - Phase `over` : récapitulatif de la partie (multiplication et saisies
 *   données dans l'ordre, colorées selon leur statut) et verdict.
 */
import { computed, onUnmounted } from 'vue'
import ExerciseCard from '../../components/ExerciseCard.vue'
import ExerciseToolbar from '../../components/ExerciseToolbar.vue'
import ActionBar from '../../components/ActionBar.vue'
import ActionButton from '../../components/ActionButton.vue'
import IconGlyph from '../../components/IconGlyph.vue'
import StatusBox from '../../components/StatusBox.vue'
import Keypad from '../../components/Keypad.vue'
import { appState, openLevelChoice } from '../../stores/app'
import { useKeypad } from '../../lib/useKeypad'
import { GOAL, PASS_PENALTY, formatTime, hasError, rowStatus, summarize } from '../tables/logic'
import * as tables from '../tables/state'

const S = tables.state

const stats = computed(() => summarize(S.results, S.runScore))
const progress = computed(() => Math.min(100, Math.round((S.runScore / GOAL) * 100)))
const goalReached = computed(() => S.runScore >= GOAL)

/** Consigne : le rappel de la table révisée. */
const instruction = computed(() => {
    if (S.mode === 'one') {
        return `Révise la <b>table de ${S.table}</b> : écris le résultat de la multiplication.`
    }
    return 'Révise <b>toutes les tables</b> : écris le résultat de la multiplication.'
})

/** Ligne du récapitulatif. */
const recapRows = computed(() => S.results)

/**
 * Fond d'une ligne du récapitulatif :
 * - multiplication réussie **du premier coup** : vert plein ;
 * - multiplication réussie **après une erreur** : vert faible ;
 * - multiplication **passée** : gris.
 */
const rowClass = (row) => {
    if (rowStatus(row) === 'correct') {
        return hasError(row) ? 'recap-retry' : 'recap-first'
    }
    return 'recap-skip'
}

/**
 * Pastille d'une saisie : la couleur porte le statut de la saisie
 * (succès = vert plein, erreur = rose, passage = gris).
 */
const attemptClass = (status) => ({
    correct: 'recap-answer-ok',
    wrong: 'recap-answer-ko',
    skipped: 'recap-answer-skip',
}[status] || 'recap-answer-skip')

/** Libellé d'une saisie : le nombre donné, ou « Passée » pour un passage. */
const attemptLabel = (attempt) => (attempt.status === 'skipped' ? 'Passée' : attempt.value)

/* ---------- Clavier ---------- */

useKeypad({
    isActive: () => appState.view === 'tables' && S.phase === 'play',
    onDigit: tables.keyIn,
    onDelete: () => tables.keyIn('⌫'),
    onEnter: tables.submit,
})

/* ---------- Fin de partie ---------- */

// Quitter l'exercice abandonne la partie (le chrono est arrêté).
onUnmounted(() => tables.abandon())
</script>

<template>
    <ExerciseCard :badge="tables.levelLabel()" :show-toolbar="S.phase === 'play'">
        <template #toolbar>
            <ExerciseToolbar
                new-label="Nouvelle partie"
                :show-custom="false"
                secondary-label="Changer de niveau"
                secondary-icon="bars"
                @new="tables.newGame"
                @secondary="openLevelChoice('tables')"
            />
        </template>

        <!-- ================= Partie en cours ================= -->
        <template v-if="S.phase === 'play'">
            <!-- Chrono + objectif -->
            <div class="flex flex-wrap items-center gap-3 bg-indigo-50/70 border-2 border-indigo-100 rounded-2xl p-3 max-w-[var(--col)] mx-auto">
                <span class="inline-flex items-center gap-2 text-2xl font-bold font-mono text-indigo-700" data-testid="tables-timer">
                    <IconGlyph name="clock" size-class="w-6 h-6" />
                    {{ formatTime(S.remaining) }}
                </span>
                <span
                    class="inline-flex items-center gap-2 text-lg font-bold"
                    :class="goalReached ? 'text-emerald-700' : 'text-slate-700'"
                    data-testid="tables-score"
                >
                    <IconGlyph name="target" size-class="w-5 h-5" />
                    {{ S.runScore }} / {{ GOAL }} points
                </span>
                <span class="flex-1 min-w-32 h-3 rounded-full bg-slate-200 overflow-hidden">
                    <span
                        class="block h-full rounded-full transition-all duration-300"
                        :class="goalReached ? 'bg-emerald-600' : 'bg-indigo-600'"
                        :style="`width:${progress}%`"
                    ></span>
                </span>
            </div>

            <!-- Multiplication proposée -->
            <div class="mt-4 text-center">
                <p class="text-5xl sm:text-6xl font-bold text-indigo-700 font-mono" data-testid="tables-question">{{ tables.questionLabel() }} =</p>
            </div>

            <!-- Réponse saisie + mauvaises réponses mémorisées.
                 La zone des erreurs garde une hauteur réservée : les pastilles
                 rouges apparaissent (et disparaissent) sans décaler le reste
                 de l'écran (pavé numérique, boutons). -->
            <div class="mt-4 flex flex-col items-center gap-2">
                <span
                    :key="`entry-${S.anim}`"
                    class="cin standalone"
                    :class="{ ok: S.lastResult === 'ok', bad: S.lastResult === 'bad', bounce: S.bounce }"
                    data-testid="tables-entry"
                ><span>{{ S.entry }}</span><i class="caret"></i></span>
                <div class="min-h-8 flex flex-wrap gap-2 justify-center items-start">
                    <div v-if="S.mistakes.length" class="flex flex-wrap gap-2 justify-center" data-testid="tables-mistakes">
                        <span
                            v-for="(mistake, index) in S.mistakes"
                            :key="`${mistake}-${index}`"
                            class="px-3 py-1 rounded-xl bg-rose-100 text-rose-700 font-bold font-mono"
                        >{{ mistake }}</span>
                    </div>
                </div>
            </div>

            <!-- Consigne / retour : un seul bloc, la hauteur ne bouge jamais -->
            <StatusBox :html="instruction" :msg="S.msg" />

            <div class="mt-3">
                <Keypad @key="tables.keyIn" />
            </div>

            <ActionBar>
                <ActionButton variant="validate" size="md" grow @click="tables.submit">
                    <IconGlyph name="check-solid" size-class="w-[18px] h-[18px]" />
                    Valider
                </ActionButton>
                <ActionButton
                    v-if="S.mistakes.length"
                    variant="soft-warning"
                    size="md"
                    @click="tables.pass"
                >
                    <IconGlyph name="arrow-right" size-class="w-[18px] h-[18px]" />
                    <span class="label-compact">Passer</span>
                    <!-- Coût du passage : affiché à l'enfant pour l'inciter à répondre -->
                    <span aria-hidden="true" class="px-1.5 py-0.5 rounded-lg bg-white text-xs font-bold text-amber-700">
                        −{{ Math.abs(PASS_PENALTY) }}
                    </span>
                </ActionButton>
            </ActionBar>
        </template>

        <!-- ================= Récapitulatif ================= -->
        <template v-else>
            <!-- Verdict : le bleu ciel célèbre l'objectif atteint ; le rose
                 clair signale l'échec (convention « erreur = rose » de l'app).
                 Typographie uniforme (text-base) : la couleur porte l'état,
                 pas une taille de texte différente. -->
            <div
                class="rounded-2xl p-4 text-center text-base leading-relaxed"
                :class="S.won ? 'bg-sky-100 text-sky-900' : 'bg-rose-100 text-rose-700'"
                data-testid="tables-verdict"
            >
                <p class="font-bold">
                    {{ S.won ? 'Bravo ! Objectif atteint !' : 'Terminé !' }}
                </p>
                <p class="font-bold mt-1">
                    {{ S.runScore }} points sur {{ GOAL }}
                </p>
                <p class="font-semibold mt-1">
                    {{ stats.correct }} réuss{{ stats.correct > 1 ? 'ies' : 'ie' }}
                    · {{ stats.firstTry }} du premier coup
                    · {{ stats.skipped }} passée{{ stats.skipped > 1 ? 's' : '' }}
                </p>
            </div>

            <StatusBox :msg="S.msg" />

            <h3 class="mt-4 text-lg font-bold text-slate-700">Tes multiplications</h3>
            <ul class="mt-2 space-y-2" data-testid="tables-recap">
                <li
                    v-for="(row, index) in recapRows"
                    :key="`${row.a}x${row.b}-${index}`"
                    class="flex flex-wrap items-center gap-2 rounded-xl px-3 py-2"
                    :class="rowClass(row)"
                    data-testid="tables-recap-row"
                >
                    <span class="font-mono font-bold">{{ row.a }} × {{ row.b }} =</span>
                    <!-- Les saisies données, dans l'ordre : la couleur porte
                         le statut (succès / erreur / passage). -->
                    <span class="flex flex-wrap items-center gap-2">
                        <span
                            v-for="(attempt, attemptIndex) in row.attempts"
                            :key="`${attempt.value}-${attemptIndex}`"
                            class="px-2 py-0.5 rounded-lg font-mono font-bold"
                            :class="attemptClass(attempt.status)"
                            data-testid="tables-recap-answer"
                        >{{ attemptLabel(attempt) }}</span>
                    </span>
                </li>
            </ul>

            <ActionBar>
                <ActionButton variant="rose" size="md" grow @click="tables.newGame">
                    <IconGlyph name="rocket" size-class="w-5 h-5" />
                    Encore une partie
                </ActionButton>
                <ActionButton variant="primary" size="md" grow @click="openLevelChoice('tables')">
                    <IconGlyph name="bars" size-class="w-5 h-5" />
                    Changer de niveau
                </ActionButton>
            </ActionBar>
        </template>
    </ExerciseCard>
</template>
