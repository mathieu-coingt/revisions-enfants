import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import ModeSelectionView from '../../src/components/ModeSelectionView.vue'
import { appState } from '../../src/stores/app'
import { EXERCISES } from '../../src/exercises/registry'
import { POINTS_BY_LEVEL } from '../../src/lib/score'

const mountView = (target = 'division') => {
    appState.target = target
    return mount(ModeSelectionView, {
        global: { stubs: { teleport: true } },
    })
}

describe('écran « Choisis ton niveau »', () => {
    beforeEach(() => {
        appState.target = 'division'
    })

    it('affiche le score gagnable pour chaque niveau', () => {
        const wrapper = mountView('division')
        const text = wrapper.text()
        expect(text).toContain(`+${POINTS_BY_LEVEL.cm1} points`)
        expect(text).toContain(`+${POINTS_BY_LEVEL.cm2} points`)
    })

    it('affiche le score gagnable du mode personnalisé', () => {
        const wrapper = mountView('division')
        expect(wrapper.text()).toContain(`+${POINTS_BY_LEVEL.perso} points`)
    })

    it('affiche les mêmes barèmes pour les trois exercices', () => {
        for (const key of Object.keys(EXERCISES)) {
            const wrapper = mountView(key)
            const text = wrapper.text()
            expect(text).toContain(`+${POINTS_BY_LEVEL.cm1} points`)
            expect(text).toContain(`+${POINTS_BY_LEVEL.cm2} points`)
            expect(text).toContain(`+${POINTS_BY_LEVEL.perso} points`)
        }
    })

    it('rappelle l’exercice en cours dans un bandeau', () => {
        const wrapper = mountView('ruler')
        expect(wrapper.text()).toContain(EXERCISES.ruler.title)
    })
})
