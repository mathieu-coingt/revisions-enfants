import { describe, it, expect } from 'vitest'
import { guardExerciseLeave, isInExercise } from '../../src/lib/leaveGuard'

const fire = (target) => {
    const event = new Event('beforeunload', { cancelable: true })
    target.dispatchEvent(event)
    return event
}

describe('guardExerciseLeave', () => {
    it('reconnaît les vues d’exercice', () => {
        expect(isInExercise('division')).toBe(true)
        expect(isInExercise('tables')).toBe(true)
        expect(isInExercise('home')).toBe(false)
        expect(isInExercise('modes')).toBe(false)
    })

    it('bloque le rechargement pendant un exercice', () => {
        const target = new EventTarget()
        guardExerciseLeave(() => 'add', target)
        expect(fire(target).defaultPrevented).toBe(true)
    })

    it('laisse recharger sur l’accueil et après l’arrêt', () => {
        const target = new EventTarget()
        let view = 'home'
        const stop = guardExerciseLeave(() => view, target)
        expect(fire(target).defaultPrevented).toBe(false)
        view = 'ruler'
        stop()
        expect(fire(target).defaultPrevented).toBe(false)
    })
})
