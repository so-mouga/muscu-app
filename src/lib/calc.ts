import { dureeEchauffement, echauffementDe } from '../data/echauffements'
import { EXERCICES, MUSCLES } from '../data/exercices'
import { dureeCircuits } from './circuits'
import { chargeProche, premiereCharge } from './charges'
import type { Exercice, ExoPlan, Muscle, Programme, Seance, SeanceModele, Serie } from '../types'

export const RIR: Record<number, string> = {
  10: 'échec',
  9: '1 en réserve',
  8: '2 en réserve',
  7: '3 en réserve',
  6: '4 en réserve',
}

export const kg = (x: number | null | undefined) =>
  x === null || x === undefined ? '—' : x.toLocaleString('fr-FR', { maximumFractionDigits: 2 })

/** Poids tapé (virgule ou point, 2 chiffres après la virgule au plus), tel quel ; null s'il n'est pas reconnu. */
export function lirePoids(texte: string): number | null {
  const t = texte.trim().replace(',', '.')
  if (!/^\d{2,3}(\.\d{1,2})?$/.test(t)) return null
  const val = parseFloat(t)
  return val > 30 && val < 250 ? val : null
}

/** Poids après un appui sur − ou + : garde les centièmes, sans erreur de calcul (70,65 + 0,1 = 70,75). */
export const poidsDecale = (poids: number, delta: number) => Math.round((poids + delta) * 100) / 100

/** `long` : « poids du corps » en toutes lettres (détail de séance) plutôt que « PDC » (là où la place manque). */
export function chargeTexte(exo: Exercice, charge: number | null | undefined, long = false): string {
  if (charge === null || charge === undefined) return 'à calibrer'
  const pdc = long ? 'poids du corps' : 'PDC'
  if (exo.mode === 'poids_corps') return charge === 0 ? pdc : `${pdc} ${charge > 0 ? '+' : '−'}${kg(Math.abs(charge))} kg`
  if (exo.mode === 'elastique') return `niveau ${charge}`
  if (exo.mode === 'par_main') return `${kg(charge)} kg/main`
  return `${kg(charge)} kg${long && exo.assistance ? ' d’assistance' : ''}`
}

/** Exercice mesuré en secondes tenues (gainage…) plutôt qu'en reps. */
export const enTemps = (exo: Exercice) => exo.mesure === 'temps'

/** Quantité d'une série : « 12 » (reps) ou « 45 s ». */
export const qte = (exo: Exercice, n: number | string) => (enTemps(exo) ? `${n} s` : `${n}`)

/** Fourchette visée : « 8–12 » ou « 30–45 s ». */
export const fourchette = (exo: Exercice, min: number, max: number) => qte(exo, min === max ? min : `${min}–${max}`)

/** « 3 × 8–12 », « 3 × 30–45 s », ou série par série quand elles diffèrent : « 12 / 10 / 8 ». */
export function schemaPlan(exo: Exercice, p: ExoPlan): string {
  const f = p.series.map((s) => (s.repsMin === s.repsMax ? `${s.repsMin}` : `${s.repsMin}–${s.repsMax}`))
  if (f.every((x) => x === f[0])) return `${p.series.length} × ${fourchette(exo, p.series[0].repsMin, p.series[0].repsMax)}`
  return qte(exo, f.join(' / '))
}

/** Charge et quantité : « 30 kg × 12 », « PDC +10 kg × 45 s », ou juste « 45 s » au poids du corps. */
export const chargeQte = (exo: Exercice, charge: number | null | undefined, n: number | string, long = false) =>
  enTemps(exo) && exo.mode === 'poids_corps' && charge === 0 ? qte(exo, n) : `${chargeTexte(exo, charge, long)} × ${qte(exo, n)}`

/** Objectif d'un exercice : « 30 kg × 12/12/10 », « 30 kg → 25 kg × 12/12 », « 45/45/45 s ». */
export function cibleTexte(exo: Exercice, charges: (number | null)[], reps: number[], long = false): string {
  const varie = charges.some((c) => c !== charges[0])
  return varie ? `${chargesTexte(exo, charges, long)} × ${qte(exo, reps.join('/'))}` : chargeQte(exo, charges[0], reps.join('/'), long)
}

/** Les charges d'un objectif : « 30 kg », « 30 kg → 25 kg » si elles changent d'une série à l'autre. */
export function chargesTexte(exo: Exercice, charges: (number | null)[], long = false): string {
  return charges.some((c) => c !== charges[0]) ? `${chargeTexte(exo, charges[0], long)} → ${chargeTexte(exo, charges[charges.length - 1], long)}` : chargeTexte(exo, charges[0], long)
}

/** Charge décalée de `d` : au poids du corps, elle peut passer sous zéro (une assistance) ; sinon, zéro est le minimum. */
export function chargeDecalee(exo: Exercice, c: number | null, d: number): number {
  const n = Math.round(((c ?? 0) + d) * 100) / 100
  return exo.mode === 'poids_corps' ? n : Math.max(0, n)
}

/**
 * Kg soulevés par une série : les deux haltères comptent pour un exercice « par main » ; au poids
 * du corps, seul le lest compte ; un exercice en temps ne compte pas.
 */
export function kgSouleves(s: Serie, exo?: Exercice): number {
  if (exo && enTemps(exo)) return 0
  if (exo?.assistance) return 0
  const charge = exo?.mode === 'poids_corps' ? Math.max(0, s.charge) : s.charge
  return charge * s.reps * (exo?.mode === 'par_main' ? 2 : 1)
}

/** Unité d'écart de quantité : « +1 rep », « +5 s ». */
export const ecartQte = (exo: Exercice | undefined, d: number) =>
  exo && enTemps(exo) ? `${d > 0 ? '+' : '−'}${Math.abs(d)} s` : `${d > 0 ? '+' : '−'}${Math.abs(d)} rep${Math.abs(d) > 1 ? 's' : ''}`

/** « PDC +10 kg × 8 @8 » ; `long` : « poids du corps +10 kg × 8 », l'effort étant écrit à part. */
export function serieTexte(exo: Exercice, s: Serie, long = false, avecEffort = true): string {
  let t = long ? chargeQte(exo, s.charge, s.reps, true) : avecEffort ? `${chargeQte(exo, s.charge, s.reps)} @${kg(s.rpe)}` : chargeQte(exo, s.charge, s.reps)
  if (s.demiReps) t += ` + ${s.demiReps} demi-reps`
  if (s.suite?.length) t += s.type === 'drop' ? s.suite.map((x) => ` ↘ ${kg(x.charge)}×${x.reps}`).join('') : ` + ${s.suite.map((x) => x.reps).join(' + ')}`
  return t
}

/** Les séries d'une séance en clair : « 65 kg × 10, 9, 8 », « 65 kg × 10, 9 · 60 kg × 8 » si la charge change. Drops et demi-reps gardent leur détail. */
export function seriesEnClair(exo: Exercice, series: Serie[]): string {
  const parties: string[] = []
  let groupe: Serie[] = []
  const vider = () => {
    if (groupe.length) parties.push(chargeQte(exo, groupe[0].charge, groupe.map((x) => x.reps).join(', '), true))
    groupe = []
  }
  for (const x of series) {
    if (x.demiReps || x.suite?.length) {
      vider()
      parties.push(serieTexte(exo, x, true))
    } else {
      if (groupe.length && groupe[0].charge !== x.charge) vider()
      groupe.push(x)
    }
  }
  vider()
  return parties.join(' · ')
}

/** Epley corrigé par le RPE. Les demi-reps ne comptent jamais. */
export function e1rm(exo: Exercice, s: Serie, poidsCorps?: number): number | null {
  if (!exo.suivreE1rm || enTemps(exo) || s.reps <= 0) return null
  let charge = s.charge
  if (exo.mode === 'poids_corps') {
    if (!poidsCorps) return null
    charge = poidsCorps + s.charge
  }
  const rtf = s.reps + (10 - s.rpe)
  return Math.round(charge * (1 + rtf / 30) * 10) / 10
}

export const estDure = (s: Serie) => s.rpe >= 7 || s.type === 'echec' || s.type === 'serie_longue'

export function dateISO(d = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const j = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${j}`
}

/** 1 = lundi … 7 = dimanche */
export const jourSemaine = (d = new Date()) => ((d.getDay() + 6) % 7) + 1

export function lundi(d = new Date()): string {
  const x = new Date(d)
  x.setDate(x.getDate() - (jourSemaine(d) - 1))
  return dateISO(x)
}

export function volumeParMuscle(seances: Seance[], exercices: Record<string, Exercice> = EXERCICES): Record<Muscle, number> {
  const v = Object.fromEntries(MUSCLES.map((m) => [m.id, 0])) as Record<Muscle, number>
  for (const seance of seances)
    for (const s of seance.series) {
      const exo = exercices[s.exoId]
      if (!exo || !estDure(s)) continue
      v[exo.muscle] += 1
      for (const sec of exo.secondaires ?? []) v[sec.muscle] += sec.coef
    }
  return v
}

/** Séries dures prévues par muscle (RPE visé ≥ 7), comptées comme `volumeParMuscle`. */
export function volumePrevu(modeles: SeanceModele[], exercices: Record<string, Exercice> = EXERCICES): Record<Muscle, number> {
  const detail = detailVolume(modeles, exercices)
  return Object.fromEntries(MUSCLES.map((m) => [m.id, detail[m.id].reduce((a, l) => a + l.series, 0)])) as Record<Muscle, number>
}

/** Un exercice dans une séance, et ce qu'il donne à un muscle ; `aide` : muscle secondaire, compté pour moitié. */
export interface LigneVolume {
  exoId: string
  nom: string
  seance: string
  series: number
  aide: boolean
}

/** D'où vient le volume prévu de chaque muscle, du plus gros au plus petit : le total est exactement `volumePrevu`. */
export function detailVolume(modeles: SeanceModele[], exercices: Record<string, Exercice> = EXERCICES): Record<Muscle, LigneVolume[]> {
  const d = Object.fromEntries(MUSCLES.map((m) => [m.id, []])) as unknown as Record<Muscle, LigneVolume[]>
  const ajouter = (muscle: Muscle, l: LigneVolume) => {
    // Une séance prévue deux fois dans la semaine : une seule ligne, avec tout ce qu'elle donne.
    const deja = d[muscle].find((x) => x.exoId === l.exoId && x.seance === l.seance)
    if (deja) deja.series += l.series
    else d[muscle].push(l)
  }
  for (const m of modeles)
    for (const p of m.exercices) {
      const exo = exercices[p.exoId]
      if (!exo) continue
      const n = p.series.filter((s, i) => s.rpe >= 7 || (p.finisseur && i === p.series.length - 1)).length
      if (!n) continue
      ajouter(exo.muscle, { exoId: p.exoId, nom: exo.nom, seance: m.nom, series: n, aide: false })
      for (const sec of exo.secondaires ?? []) ajouter(sec.muscle, { exoId: p.exoId, nom: exo.nom, seance: m.nom, series: sec.coef * n, aide: true })
    }
  for (const l of Object.values(d)) l.sort((a, b) => b.series - a.series || Number(a.aide) - Number(b.aide))
  return d
}

/** Séances d'une semaine type : celles qui ont un jour (sinon toutes, s'il n'y a pas de planning). */
export function semaineType(p: Programme): Programme['seances'] {
  const planifiees = p.seances.filter((e) => e.jour)
  return planifiees.length ? planifiees : p.seances
}

/** Heures de sommeil (moyenne) → « 6 h 05 » ; arrondi à la minute avant de couper, jamais « 5 h 60 ». */
/**
 * « 10 491 » : milliers séparés par une espace insécable ordinaire. `toLocaleString('fr-FR')` met une espace fine
 * que la police Barlow n'a pas : sur le S25, « 10491 » s'affichait collé (10 nov. 2026).
 */
export const milliers = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')

export function heuresMinutes(h: number): string {
  const min = Math.round(h * 60)
  return `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}`
}

export function duree(ms: number): string {
  const min = Math.round(ms / 60000)
  if (min < 1) return '< 1 min'
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}`
}

export function chrono(s: number): string {
  const a = Math.abs(Math.round(s))
  return `${s < 0 ? '+' : ''}${Math.floor(a / 60)}:${String(a % 60).padStart(2, '0')}`
}

export const dateCourte = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })

/** Repos à lancer après la série `index` (0 = première) sur `total` séries prévues aujourd'hui. */
export function reposApres(plan: ExoPlan, index: number, total: number): number {
  if (index >= total - 1 && plan.reposApres !== undefined) return plan.reposApres
  return plan.series[Math.min(index, plan.series.length - 1)]?.repos ?? plan.repos
}

/** « 2:30 », « 150 » (secondes) ou « 2 » (minutes) → secondes. null si illisible. */
export function lireDuree(texte: string): number | null {
  const t = texte.trim().replace(/[.,h']/g, ':')
  const m = t.match(/^(\d+):(\d{1,2})$/)
  if (m) return +m[1] * 60 + +m[2]
  if (/^\d+$/.test(t)) return +t <= 15 ? +t * 60 : +t
  return null
}

/** « 3:00 », ou « 2:00–3:00 » si le repos varie selon la série. */
export function reposTexte(plan: ExoPlan): string {
  if (plan.enchaine) {
    return plan.repos > 0 ? `${chrono(plan.repos)} (transition)` : 'enchaîné direct'
  }
  const valeurs = [...new Set(plan.series.map((s) => s.repos ?? plan.repos))].sort((a, b) => a - b)
  const t = valeurs.length > 1 ? `${chrono(valeurs[0])}–${chrono(valeurs[valeurs.length - 1])}` : chrono(valeurs[0] ?? plan.repos)
  return plan.reposApres !== undefined ? `${t}, puis ${chrono(plan.reposApres)}` : t
}

/** Durée estimée : ~1 min par série (installation comprise), les repos prévus, ~1 min par chauffe. */
/** Temps prévu (s) pour l'exercice `i` : chauffes, séries, repos entre les séries et repos qui le précède. */
export function dureePrevueExo(plans: ExoPlan[], i: number): number {
  const p = plans[i]
  const n = p.series.length
  let s = n * 60 + p.chauffes.length * 60
  for (let k = 0; k < n - 1; k++) s += reposApres(p, k, n)
  const prec = plans[i - 1]
  if (prec) s += reposApres(prec, prec.series.length - 1, prec.series.length)
  return s
}

export function dureeEstimee(m: SeanceModele): number {
  if (!m.exercices.length && !m.circuits?.length) return 0
  const s = m.exercices.reduce((a, _, i) => a + dureePrevueExo(m.exercices, i), dureeEchauffement(echauffementDe(m)) + dureeCircuits(m))
  return Math.max(5, Math.round(s / 300) * 5)
}

/** Durée effective d'une séance : de la 1re à la dernière série si possible, sinon fin - début ; toujours plafonnée à 4 h (séance oubliée ouverte). */
export function dureeSeanceEffective(s: Seance): number {
  const MAX = 4 * 3600000
  // Les circuits comptent aussi : faits après les séries, ils seraient sinon hors de la durée.
  const heures = [...s.series.map((x) => x.heure), ...Object.values(s.circuitsFaits ?? {}).flatMap((c) => (c.passe && !c.tours ? [] : [c.debut, c.fin]))].filter((h): h is number => typeof h === 'number' && h > 0)
  if (heures.length >= 2) {
    const diff = Math.max(...heures) - Math.min(...heures)
    if (diff > 0) return Math.min(diff, MAX)
  }
  const fin = s.fin ?? (heures.length ? Math.max(...heures) : s.debut)
  const total = fin - s.debut
  return total > 0 ? Math.min(total > MAX && heures.length ? Math.max(...heures) - s.debut : total, MAX) : 0
}

/** Durée réelle habituelle (min) d'une séance : médiane des 3 dernières fois, arrondie à 5 min. */
/** Séances de référence pour la durée habituelle : les 3 dernières vraiment faites (entre 15 min et 4 h). */
export const seancesHabituelles = (modeleId: string, terminees: Seance[]) =>
  terminees
    .filter((s) => s.modeleId === modeleId && s.series.length > 0 && !s.deload)
    .filter((s) => {
      const ms = dureeSeanceEffective(s)
      // Au plafond de 4 h, c'est une séance oubliée ou coupée : elle ne dit rien de la durée habituelle.
      return ms >= 15 * 60000 && ms < 4 * 3600000
    })
    .sort((a, b) => b.debut - a.debut)
    .slice(0, 3)

export function dureeHabituelle(modeleId: string, terminees: Seance[]): number | null {
  const d = seancesHabituelles(modeleId, terminees)
    .map((s) => dureeSeanceEffective(s))
    .sort((a, b) => a - b)
  if (!d.length) return null
  return Math.max(5, Math.round(d[Math.floor(d.length / 2)] / 300000) * 5)
}

/** « 55 min », « 1 h 05 ». */
export const minutes = (n: number) => (n < 60 ? `${n} min` : `${Math.floor(n / 60)} h ${String(n % 60).padStart(2, '0')}`)

/** Quatre heures après le début et plus rien depuis 2 h : la séance a été oubliée, pas juste longue. */
export function seanceOubliee(s: Pick<Seance, 'debut' | 'series' | 'circuitsFaits' | 'circuitEnCours'>, maintenant: number): boolean {
  const derniere = Math.max(s.debut, s.circuitEnCours?.depart ?? 0, ...Object.values(s.circuitsFaits ?? {}).map((c) => c.fin), ...s.series.map((x) => x.heure).filter((h) => h > 0))
  return maintenant - s.debut > 4 * 3600000 && maintenant - derniere > 2 * 3600000
}

/** Durée affichée sur une séance : la durée réelle habituelle, dite comme telle, sinon l'estimation du plan. Rien pour une séance vide. */
export function dureeTexte(m: SeanceModele, terminees: Seance[] | undefined): string {
  if (!m.exercices.length && !m.circuits?.length) return ''
  const h = terminees && dureeHabituelle(m.id, terminees)
  return h ? `≈ ${minutes(h)} d’habitude` : `≈ ${minutes(dureeEstimee(m))}`
}

/** Muscu soutenue ≈ 5 MET ; poids par défaut 75 kg quand aucune pesée n'existe. */
export const MET_MUSCU = 5
export const POIDS_DEFAUT = 75
export function calories(ms: number, poids?: number): number {
  return Math.round((MET_MUSCU * (poids ?? POIDS_DEFAUT) * ms) / 3600000)
}

/**
 * Temps passé par exercice (ms) : chaque intervalle entre deux validations compte pour
 * l'exercice de la série validée (mise en place, chauffe et repos qui la précèdent compris).
 */
export function tempsParExo(seance: Pick<Seance, 'debut' | 'series'>): Record<string, number> {
  const t: Record<string, number> = {}
  let prec = seance.debut
  for (const s of [...seance.series].sort((a, b) => a.heure - b.heure)) {
    t[s.exoId] = (t[s.exoId] ?? 0) + Math.max(0, s.heure - prec)
    prec = Math.max(prec, s.heure)
  }
  return t
}

/** Chauffe « 25×8 » → charge et reps ; texte libre → null. */
/** Séance allégée : un échauffement à 90 % ou plus de la charge du jour n'échauffe plus, il fait une série de plus. Pas pour un exercice assisté, où moins de kg est plus dur. */
export function chauffeTropLourde(exo: Exercice, c: string, chargeDuJour: number | null | undefined): boolean {
  if (exo.assistance) return false
  const p = lirePourcentChauffe(c)
  if (p) return p.pct >= 90
  const l = lireChauffe(c)
  return !!l && !!chargeDuJour && chargeDuJour > 0 && l.charge >= chargeDuJour * 0.9
}

/** Chauffe calculée à chaque séance : « 50%×8 » = 50 % de la charge du jour. */
export function lirePourcentChauffe(c: string): { pct: number; reps: number } | null {
  const m = /^\s*([\d.,]+)\s*%\s*[×x*]\s*(\d+)\s*$/i.exec(c)
  return m ? { pct: parseFloat(m[1].replace(',', '.')), reps: parseInt(m[2]) } : null
}

/** Exercice dont la chauffe peut se calculer en % de la charge du jour : pas au poids du corps, à l'élastique, assisté ni en temps. */
export const chauffeCalculable = (exo: Exercice) => (exo.mode === 'machine' || exo.mode === 'par_main') && !exo.assistance && !enTemps(exo)

/**
 * La chauffe telle qu'on la fait aujourd'hui. En % : la charge du jour, arrondie au palier actuel de la machine (jamais
 * sous la barre vide ni sous un palier) ; sans charge connue, elle reste en %. En kg : telle qu'elle a été écrite.
 */
export function chauffeDuJour(exo: Exercice, c: string, chargeDuJour: number | null | undefined): { charge: number; reps: number } | { pct: number; reps: number } | null {
  const p = lirePourcentChauffe(c)
  if (p) {
    if (!chargeDuJour || chargeDuJour <= 0) return p
    const arrondie = chargeProche(exo, (chargeDuJour * p.pct) / 100)
    return { charge: Math.round(Math.max(exo.barre ?? premiereCharge(exo), arrondie) * 100) / 100, reps: p.reps }
  }
  return lireChauffe(c)
}

/** La chauffe en clair : « 30 kg × 8 », « 50 % × 8 » tant que la charge n'est pas connue, ou le texte libre. */
export function texteChauffe(exo: Exercice, c: string, chargeDuJour: number | null | undefined): string {
  const j = chauffeDuJour(exo, c, chargeDuJour)
  if (!j) return c
  return 'pct' in j ? `${kg(j.pct)} % × ${j.reps}` : chargeQte(exo, j.charge, j.reps)
}

export function lireChauffe(c: string): { charge: number; reps: number } | null {
  const m = /^\s*([\d.,]+)\s*(?:kg)?\s*[×x*]\s*(\d+)\s*$/i.exec(c)
  return m ? { charge: parseFloat(m[1].replace(',', '.')), reps: parseInt(m[2]) } : null
}

/** Comparaison avec la même série la dernière fois : plus lourd, ou plus de reps à charge égale = mieux. */
export function ecartSerie(s: Serie, avant: Serie | undefined, exo?: Exercice): { sens: 'mieux' | 'egal' | 'moins'; texte: string } | null {
  if (!avant) return null
  const dc = Math.round((s.charge - avant.charge) * 100) / 100
  const dr = s.reps - avant.reps
  const texte = [dc ? `${dc > 0 ? '+' : '−'}${kg(Math.abs(dc))} kg${exo?.assistance ? ' d’assistance' : ''}` : '', dr ? ecartQte(exo, dr) : '']
    .filter(Boolean)
    .join(', ')
  // Exercice assisté : moins d'assistance = plus dur, donc mieux.
  const dur = exo?.assistance ? -dc : dc
  const sens = dur > 0 || (dur === 0 && dr > 0) ? 'mieux' : dur === 0 && dr === 0 ? 'egal' : 'moins'
  // Mêmes charge et reps : l'effort noté dit si c'était plus dur ou plus facile.
  const memes = exo && enTemps(exo) ? 'même temps' : 'mêmes reps'
  const effort = s.rpe > avant.rpe ? `${memes}, effort plus dur` : s.rpe < avant.rpe ? `${memes}, effort plus facile` : 'identique'
  return { sens, texte: texte || effort }
}

export type SensationNiveau = 'Difficile' | 'Bien' | 'Au top'

export function niveauSensation(val: number): SensationNiveau {
  if (val <= 2) return 'Difficile'
  if (val >= 4.5) return 'Au top'
  return 'Bien'
}

/** Sensation générale d'une séance (à partir de son énergie/ressenti ou des deux). */
export function sensationSeance(seance: { ressenti?: number; energie?: number }): { val: number; label: SensationNiveau } | null {
  const notes = [seance.ressenti, seance.energie].filter((n): n is number => typeof n === 'number')
  if (!notes.length) return null
  const val = notes.reduce((a, b) => a + b, 0) / notes.length
  return { val, label: niveauSensation(val) }
}
