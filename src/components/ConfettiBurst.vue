<script setup>
/**
 * Salve de confettis : félicitations pour l'enfant.
 *
 * Le composant observe `confettiState.burst` (`src/lib/confetti.js`) : chaque
 * incrément fait sauter des confettis sur un `<canvas>` en surimpression.
 *
 * Choix :
 * - la bibliothèque **canvas-confetti** est utilisée directement (elle gère
 *   la physique des particules et le nettoyage du canvas) ;
 * - le canvas est **le nôtre** (`data-testid="confetti"`) → il reste dans le
 *   DOM, ce qui permet de le cibler dans les tests et de maîtriser son
 *   empilement (`pointer-events: none` → l'enfant continue de jouer) ;
 * - trois salves (deux canons latéraux + une explosion centrale) → les
 *   confettis « sautent dans tous les sens » ;
 * - `disableForReducedMotion` → l'animation est coupée si le système demande
 *   de limiter les animations.
 */
import { onMounted, ref, watch } from 'vue'
import confetti from 'canvas-confetti'
import { confettiState } from '../lib/confetti'

/** Palette festive (harmonisée avec les couleurs de l'app). */
const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#0ea5e9', '#a855f7']

const canvas = ref(null)
let fire = null

/** Deux canons latéraux + une explosion centrale. */
const SALVES = [
    { particleCount: 60, angle: 60, spread: 55, startVelocity: 50, origin: { x: 0, y: 1 } },
    { particleCount: 60, angle: 120, spread: 55, startVelocity: 50, origin: { x: 1, y: 1 } },
    { particleCount: 70, angle: 90, spread: 180, startVelocity: 45, origin: { x: 0.5, y: 0.5 } },
]

onMounted(() => {
    const el = canvas.value
    if (!el) return
    // Navigateur sans support du canvas 2D (ou environnement de test) :
    // on n'instancie rien, l'app fonctionne normalement sans confettis.
    let supported = false
    try {
        supported = !!el.getContext('2d')
    } catch {
        supported = false
    }
    if (!supported) return
    fire = confetti.create(el, {
        resize: true,
        disableForReducedMotion: true,
    })
})

watch(
    () => confettiState.burst,
    () => {
        if (!fire) return
        SALVES.forEach((salve, i) => {
            setTimeout(() => {
                fire({
                    ...salve,
                    colors: COLORS,
                    ticks: 260,
                    gravity: 1,
                    scalar: 1.1,
                })
            }, i * 140)
        })
    },
)
</script>

<template>
    <canvas
        ref="canvas"
        data-testid="confetti"
        :data-burst="confettiState.burst"
        aria-hidden="true"
        class="fixed inset-0 w-full h-full pointer-events-none z-[45]"
    ></canvas>
</template>
