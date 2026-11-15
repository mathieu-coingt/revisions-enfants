import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import ModeSelectionView from '../../src/components/ModeSelectionView.vue'
import { appState } from '../../src/stores/app'
import { EXERCISES } from '../../src/exercises/registry'
import { POINTS_BY_EXERCISE, POINTS_BY_LEVEL } from '../../src/lib/score'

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
        expect(text).toContain('+10 points')
        expect(text).toContain('+15 points')
        expect(text).toContain('+20 points')
        expect(text).not.toMatch(/CM1|CM2/)
    })

    it('affiche le score gagnable du mode personnalisé', () => {
        const wrapper = mountView('division')
        expect(wrapper.text()).toContain(`+${POINTS_BY_LEVEL.perso} points`)
    })

    it('affiche le barème propre à chaque exercice posé', () => {
        for (const key of ['division', 'ruler', 'subs', 'add', 'mul']) {
            const wrapper = mountView(key)
            const levels = wrapper.find('[data-testid="levels"]').findAll('button')
            expect(levels.map((b) => b.text())).toEqual(
                ['facile', 'moyen', 'difficile'].map((id) => expect.stringContaining(`+${POINTS_BY_EXERCISE[key][id]} points`)),
            )
            expect(wrapper.text()).toContain(`+${POINTS_BY_LEVEL.perso} points`)
        }
    })

    it('donne au « Mode personnalisé » une couleur distincte de celle des niveaux', () => {
        for (const key of ['division', 'ruler', 'subs', 'add', 'mul']) {
            const wrapper = mountView(key)
            const buttons = wrapper.findAll('button')
            const custom = buttons.find(button => button.text().includes('Mode personnalisé'))
            expect(custom.classes()).toContain('bg-purple-600')
            for (const button of buttons.filter(b => b !== custom)) {
                expect(button.classes()).not.toContain('bg-purple-600')
            }
            // Le niveau « Difficile » reste orange, il ne se confond plus avec le mode personnalisé.
            const hard = buttons.find(button => button.text().includes('Difficile'))
            if (hard) expect(hard.classes()).toContain('bg-amber-500')
        }
    })

    it('affiche le barème des trois niveaux du jeu des tables', () => {
        const wrapper = mountView('tables')
        const text = wrapper.text()
        expect(text).toContain(`+${POINTS_BY_LEVEL.facile} points`)
        expect(text).toContain(`+${POINTS_BY_LEVEL.moyen} points`)
        expect(text).toContain(`+${POINTS_BY_LEVEL.difficile} points`)
        expect(text).not.toContain('Mode personnalisé')
    })

    it('propose le choix des tables puis le niveau', () => {
        const wrapper = mountView('tables')
        const text = wrapper.text()
        expect(text).toContain('1 · Choisis tes tables')
        expect(text).toContain('2 · Choisis ton niveau')
        expect(text).toContain('Toutes les tables')
        expect(text).toContain('Une seule table')
    })

    it('rappelle l’exercice en cours dans un bandeau', () => {
        const wrapper = mountView('ruler')
        expect(wrapper.text()).toContain(EXERCISES.ruler.title)
    })

    it('affiche le barème propre des additions posées', () => {
        const text = mountView('add').text()
        expect(text).toContain('Additions posées')
        expect(text).toMatch(/Facile.*\+5 points/)
        expect(text).toMatch(/Moyen.*\+10 points/)
        expect(text).toMatch(/Difficile.*\+15 points/)
    })
})
