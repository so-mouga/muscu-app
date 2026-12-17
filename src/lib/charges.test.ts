import { EXERCICES } from '../data/exercices'
import type { ExoPlan, Serie } from '../types'
import { chauffeDuJour } from './calc'
import { capMin, capPropose } from './caps'
import { chargeBaisseExo, chargeMaxDe, chargeProche, chargeVoisine, lireCharges, listeCharges } from './charges'
import { suggestionDeload } from './cycle'
import { monterMaintenant, suggere } from './progression'

// La poulie de l'utilisateur : 0, 2,5, 5, puis de 5 en 5 jusqu'à 35 kg.
const POULIE = { ...EXERCICES.extension_corde, pas: 2.5, charges: [2.5, 5, 10, 15, 20, 25, 30, 35] }
const plan: ExoPlan = { exoId: POULIE.id, repos: 60, series: [1, 2, 3].map(() => ({ repsMin: 12, repsMax: 15, rpe: 8 })), charge: null, chauffes: [], finisseur: false }
const series = (charge: number, ...reps: number[]): Serie[] => reps.map((r, i) => ({ id: String(i), exoId: POULIE.id, type: 'normale', charge, reps: r, rpe: 8, heure: 0 }))

describe('charges de la machine', () => {
  it('lit ce qui est tapé, à la virgule ou au point, trié et sans doublon', () => {
    expect(lireCharges('5 2,5  10;10 1.25 abc -3')).toEqual([1.25, 2.5, 5, 10])
    expect(lireCharges('')).toEqual([])
  })

  it('ne compte qu’à partir de deux charges, et seulement pour une machine ou des haltères', () => {
    expect(listeCharges({ ...POULIE, charges: [10] })).toBeUndefined()
    expect(listeCharges({ ...EXERCICES.tractions, charges: [5, 10] })).toBeUndefined()
    expect(listeCharges(POULIE)).toEqual(POULIE.charges)
  })

  it('− et + suivent la pile : 10 → 15, 10 → 5 → 2,5 → 0, et rien au-dessus de 35', () => {
    expect(chargeVoisine(POULIE, 10, 1)).toBe(15)
    expect(chargeVoisine(POULIE, 10, -1)).toBe(5)
    expect(chargeVoisine(POULIE, 2.5, -1)).toBe(0)
    expect(chargeVoisine(POULIE, 0, -1)).toBe(0)
    expect(chargeVoisine(POULIE, 35, 1)).toBe(35)
    // Une charge notée avant, hors liste : la plus proche dans le sens demandé.
    expect(chargeVoisine(POULIE, 12, 1)).toBe(15)
    expect(chargeVoisine(POULIE, 12, -1)).toBe(10)
    // Sans liste : un palier, comme avant.
    expect(chargeVoisine(EXERCICES.extension_corde, 10, 1)).toBe(10 + EXERCICES.extension_corde.pas)
  })

  it('la dernière charge est la charge max, jamais pour une assistance', () => {
    expect(chargeMaxDe(POULIE)).toBe(35)
    expect(chargeMaxDe({ ...POULIE, assistance: true })).toBeUndefined()
  })

  it('le conseil de monter propose une charge qui existe, et demande de confirmer le gros saut', () => {
    const top = series(10, 15, 15, 15)
    expect(suggere(POULIE, plan, [top, top]).charges).toEqual([15, 15, 15])
    expect(suggere(POULIE, plan, [top]).decision).toBe('consolider')
    // En haut de la pile : on ne monte plus.
    const auMax = series(35, 15, 15, 15)
    expect(suggere(POULIE, plan, [auMax, auMax]).decision).toBe('consolider')
  })

  it('« monte la charge » en séance : la charge suivante, jamais au-delà de la pile', () => {
    expect(monterMaintenant(POULIE, plan, series(10, 18)[0], 1)).toBe(15)
    expect(monterMaintenant(POULIE, plan, series(35, 18)[0], 1)).toBeNull()
  })

  // Semaine allégée : 20 → 15 ; à 10 kg, la charge d'en dessous ferait −50 %, on garde (comme des petits haltères).
  it('échauffements, semaine allégée et drop set tombent sur une charge de la pile', () => {
    expect(chargeProche(POULIE, 12)).toBe(10)
    expect(chauffeDuJour(POULIE, '50%×8', 20)).toEqual({ charge: 10, reps: 8 })
    expect(chauffeDuJour(POULIE, '50%×8', 4)).toEqual({ charge: 2.5, reps: 8 })
    expect(suggestionDeload(POULIE, { decision: 'pareil', charges: [20, 10], reps: [12, 12], message: '' }).charges).toEqual([15, 10])
    expect(chargeBaisseExo(POULIE, 20)).toBe(15)
    expect(chargeBaisseExo(POULIE, 5)).toBe(2.5)
  })

  it('le cap se choisit dans la pile', () => {
    const regle = { genre: 'charge' as const, series: 3, reps: 12 }
    expect(capMin(POULIE, regle, 10)).toBe(15)
    expect(capPropose(POULIE, regle, 10)).toBe(30)
    expect(capPropose(POULIE, regle, 35)).toBeNull()
  })
})
