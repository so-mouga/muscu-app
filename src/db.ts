import Dexie, { type EntityTable } from 'dexie'
import { EXERCICES } from './data/exercices'
import { MODELES } from './data/programme'
import { avantSonCycle, cycleEnFourchette } from './lib/cycle'
import { enFourchette } from './lib/programme'
import type { Activite, Cycle, Exercice, JourJournal, Mesure, Pesee, PhotoCorps, Programme, Reglage, Seance, SeanceModele } from './types'

export const db = new Dexie('muscu') as Dexie & {
  seances: EntityTable<Seance, 'id'>
  pesees: EntityTable<Pesee, 'date'>
  reglages: EntityTable<Reglage, 'cle'>
  /** Séances créées ou modifiées (remplacent la séance préchargée de même id). */
  modeles: EntityTable<SeanceModele, 'id'>
  /** Exercices créés par l'utilisateur. */
  exercices: EntityTable<Exercice, 'id'>
  programmes: EntityTable<Programme, 'id'>
  mesures: EntityTable<Mesure, 'date'>
  photos: EntityTable<PhotoCorps, 'id'>
  activites: EntityTable<Activite, 'id'>
  cycles: EntityTable<Cycle, 'id'>
  /** Sommeil et calories, jour par jour. */
  journal: EntityTable<JourJournal, 'date'>
}

db.version(1).stores({
  seances: 'id, date, debut, enCours',
  pesees: 'date',
  reglages: 'cle',
})

db.version(2)
  .stores({ modeles: 'id', exercices: 'id' })
  .upgrade((tx) =>
    tx
      .table('seances')
      .toCollection()
      .modify((s: Seance) => {
        s.exercices ??= structuredClone(MODELES[s.modeleId ?? '']?.exercices ?? [])
        s.ajustSeries ??= {}
      })
  )

db.version(3).stores({ programmes: 'id' })
db.version(4).stores({ mesures: 'date', photos: 'id, date' })
db.version(5).stores({ activites: 'id, date' })
db.version(6).stores({ cycles: 'id' })
db.version(7).stores({ journal: 'date' })

// Plus de nombre fixe de reps : tout passe en fourchette (choix de l'utilisateur, 4 nov. 2026). Les séances déjà faites ne changent pas.
db.version(8)
  .stores({})
  .upgrade(async (tx) => {
    const crees = new Map((await tx.table('exercices').toArray()).map((e: Exercice) => [e.id, e]))
    const enTemps = (id: string) => (crees.get(id) ?? EXERCICES[id])?.mesure === 'temps'
    // Une donnée inattendue reste telle quelle : la mise à jour ne doit jamais empêcher l'appli de s'ouvrir.
    const sansBloquer = (f: () => void) => {
      try {
        f()
      } catch {
        /* laissée telle quelle */
      }
    }
    await tx.table('modeles').toCollection().modify((m: SeanceModele) => sansBloquer(() => (m.exercices = enFourchette(m, enTemps).exercices)))
    await tx.table('cycles').toCollection().modify((c: Cycle) => sansBloquer(() => Object.assign(c, cycleEnFourchette(c, enTemps))))
  })

// Une séance faite avant le début d'un cycle à venir lui était rattachée : le cycle affichait « 1 séance faite » avant d'avoir commencé.
db.version(9)
  .stores({})
  .upgrade(async (tx) => {
    const debuts = new Map((await tx.table('cycles').toArray()).map((c: Cycle) => [c.id, c.debut]))
    await tx
      .table('seances')
      .filter((s: Seance) => avantSonCycle(s, debuts))
      .modify((s: Seance) => {
        delete s.cycleId
        delete s.semaine
      })
  })

// « Mollets debout machine » retiré de la bibliothèque (doublon) : un programme Haut / Bas déjà pris passe sur « Mollets debout », dans la séance et sa copie du cycle. Les séances faites ne changent pas.
db.version(10)
  .stores({})
  .upgrade(async (tx) => {
    const remplacer = (m: SeanceModele) => {
      for (const e of m.exercices) if (e.exoId === 'mollets_debout') e.exoId = 'mollets_machine'
    }
    await tx.table('modeles').toCollection().modify(remplacer)
    await tx.table('cycles').toCollection().modify((c: Cycle) => c.modeles?.forEach(remplacer))
  })

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

export { historiqueDe } from './lib/historique'

export const setReglage = (cle: string, valeur: unknown) => db.reglages.put({ cle, valeur })

/**
 * Modifie un exercice (de base ou créé) : la version de l'utilisateur remplace celle de la bibliothèque
 * (« ↺ Revenir à l'original » l'efface). Changer le palier remplace l'ancien réglage `pas:` de l'exercice.
 */
export async function modifierExercice(id: string, changement: Partial<Exercice>) {
  const base = (await db.exercices.get(id)) ?? EXERCICES[id]
  if (!base) return
  await db.exercices.put({ ...base, ...changement })
  if (changement.pas !== undefined) await db.reglages.delete(`pas:${id}`)
}

/** Exercice avec le pas de charge personnalisé éventuel. */
export function exoAvecReglages(exo: Exercice, reglages: Reglage[]): Exercice {
  const pas = reglages.find((r) => r.cle === `pas:${exo.id}`)?.valeur
  return typeof pas === 'number' && pas > 0 ? { ...exo, pas } : exo
}

export async function dernierPoids(): Promise<number | undefined> {
  const p = await db.pesees.orderBy('date').toArray().then((t) => t.at(-1))
  return p?.poids
}

export async function demanderStockagePersistant() {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) await navigator.storage.persist()
  } catch {
    /* non disponible */
  }
}

// Photos lues sans curseur (`uniqueKeys`, `anyOf`, `filter` en ouvrent un) : Safari sur iPhone en rate parfois l'ouverture,
// « Unable to open cursor », et l'appli affichait « Oups » (vu le 10 déc. 2026 en ouvrant le Journal). Les photos sont lourdes :
// on lit les clés (`primaryKeys`, sans curseur), puis une seule photo pour connaître sa date.

/** Date de la photo la plus récente, ou de la plus récente avant `avant`. */
export async function dernierePhotoDate(avant?: string): Promise<string | undefined> {
  const ids = await (avant ? db.photos.where('date').below(avant) : db.photos.orderBy('date')).primaryKeys()
  const id = ids.at(-1)
  return id ? (await db.photos.get(id))?.date : undefined
}

/** Toutes les dates où il y a des photos, triées : une photo lue par jour photographié. */
export async function datesPhotos(): Promise<string[]> {
  const dates: string[] = []
  for (;;) {
    const derniere = dates.at(-1)
    const [id] = await (derniere ? db.photos.where('date').above(derniere) : db.photos.orderBy('date')).limit(1).primaryKeys()
    const date = id ? (await db.photos.get(id))?.date : undefined
    if (!date) return dates
    dates.push(date)
  }
}

/** Les photos de ces jours. */
export async function photosDes(dates: (string | undefined)[]): Promise<PhotoCorps[]> {
  const jours = [...new Set(dates.filter((d): d is string => !!d))]
  return (await Promise.all(jours.map((d) => db.photos.where('date').equals(d).toArray()))).flat()
}

/** Nombre de photos de ces jours. */
export async function nbPhotosDes(dates: string[]): Promise<number> {
  return (await Promise.all([...new Set(dates)].map((d) => db.photos.where('date').equals(d).count()))).reduce((a, b) => a + b, 0)
}
