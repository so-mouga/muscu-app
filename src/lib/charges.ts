import type { Exercice } from '../types'
import { chargeBaisse } from './finisseur'

/**
 * Les charges d'une machine qui ne vont pas de palier en palier (17 déc. 2026, idée de l'utilisateur) : une poulie en
 * 2,5 · 5 · 10 · 15 … 35 kg, une pile avec de petites plaques en haut. On recopie ce qui est écrit sur la pile ; sans
 * liste, le palier compte comme avant. Tout ce qui propose une charge passe par ici, pour ne jamais proposer 12 kg
 * sur une pile qui saute de 10 à 15.
 */

const EPS = 1e-6
const arr = (x: number) => Math.round(x * 100) / 100

/** Lit ce qui est tapé : « 2,5 5 10 » ou « 2.5; 5; 10 ». Triées, sans doublon ni valeur négative. */
export function lireCharges(t: string): number[] {
  const l = t
    .split(/[\s;/]+/)
    .map((x) => parseFloat(x.replace(',', '.')))
    .filter((v) => isFinite(v) && v >= 0)
    .map(arr)
  return [...new Set(l)].sort((a, b) => a - b)
}

/** La liste qui compte : seulement pour une machine ou des haltères, et s'il y a au moins deux charges. */
export const listeCharges = (exo: Exercice): number[] | undefined => ((exo.mode === 'machine' || exo.mode === 'par_main') && exo.charges && exo.charges.length >= 2 ? exo.charges : undefined)

/** La charge max : la dernière de la liste, sinon celle réglée à la main. Jamais pour une assistance (plus de kg = plus facile). */
export const chargeMaxDe = (exo: Exercice): number | undefined => (exo.assistance ? undefined : (listeCharges(exo)?.at(-1) ?? exo.chargeMax))

/** Les charges possibles, 0 compris (la poignée seule). */
const possibles = (l: number[]) => (l[0] > 0 ? [0, ...l] : l)

/**
 * La charge d'à côté : la suivante dans la liste (`sens` 1) ou la précédente (−1). Une charge hors liste (notée avant)
 * va à la plus proche dans ce sens. En haut de la liste, elle reste. Sans liste : ± un palier, comme avant.
 */
export function chargeVoisine(exo: Exercice, c: number | null, sens: 1 | -1): number {
  const l = listeCharges(exo)
  if (!l) {
    const n = arr((c ?? 0) + sens * exo.pas)
    return exo.mode === 'poids_corps' ? n : Math.max(0, n)
  }
  const v = c ?? 0
  const p = possibles(l)
  if (sens > 0) return p.find((x) => x > v + EPS) ?? v
  return [...p].reverse().find((x) => x < v - EPS) ?? Math.max(0, v)
}

/** La charge de la machine la plus proche de `x` (échauffements, semaine allégée). Sans liste : arrondie au palier. */
export function chargeProche(exo: Exercice, x: number): number {
  const l = listeCharges(exo)
  if (!l) return arr(Math.round(x / exo.pas) * exo.pas)
  return possibles(l).reduce((m, v) => (Math.abs(v - x) < Math.abs(m - x) - EPS ? v : m))
}

/** La plus petite charge non nulle : une chauffe ne descend jamais en dessous. */
export const premiereCharge = (exo: Exercice): number => listeCharges(exo)?.find((v) => v > 0) ?? exo.pas

/** Drop set : environ 25 % de moins, sur une charge qui existe, et toujours plus léger. */
export function chargeBaisseExo(exo: Exercice, charge: number): number {
  if (!listeCharges(exo)) return chargeBaisse(charge, exo.pas)
  const c = chargeProche(exo, charge * 0.75)
  return c < charge - EPS ? c : chargeVoisine(exo, charge, -1)
}

/** Pour le texte partagé : « charges de la machine : 2,5, 5, 10 … 35 kg ». */
export function texteCharges(l: number[], unite: string): string {
  const f = (v: number) => String(v).replace('.', ',')
  return `charges de la machine : ${l.map(f).join(', ')} ${unite}`
}
