import type { ExoPlan, SeanceModele, SeriePlan } from '../types'

/**
 * Programmes tout prêts, proposés à un nouvel utilisateur (Accueil) et dans l'onglet Programmes. Recompo n'en est plus
 * (11 nov. 2026) : c'était le programme d'essai de l'auteur, avec ses charges ; il reste dans `programme.ts` pour qui l'a déjà.
 * Charges à calibrer (null) : la 1re séance sert à trouver la bonne charge. Volume de chaque muscle
 * dans la zone utile (vérifié par un test). Choisir un programme copie ses séances chez l'utilisateur.
 */
export interface ProgrammeType {
  id: string
  nom: string
  /** « Débutant · 3 séances par semaine » */
  pour: string
  description: string
  seances: SeanceModele[]
  /** Pris sans cycle de 6 semaines (donc sans semaine allégée), et jamais proposé d'office au démarrage. */
  sansCycle?: boolean
}

const s = (n: number, repsMin: number, repsMax: number, rpe = 8): SeriePlan[] => Array.from({ length: n }, () => ({ repsMin, repsMax, rpe }))
const exo = (exoId: string, repos: number, series: SeriePlan[]): ExoPlan => ({ exoId, repos, series, charge: null, chauffes: [], finisseur: false })
const seance = (id: string, nom: string, sousTitre: string, jour: number, exercices: ExoPlan[]): SeanceModele => ({ id, nom, sousTitre, jour, exercices })

const FB_A = seance('fb_a', 'Full body A', '', 1, [
  exo('presse', 150, s(3, 10, 12, 7)),
  exo('dev_couche_halteres', 150, s(3, 8, 12, 7)),
  exo('tirage_large', 150, s(3, 10, 12, 7)),
  exo('elevation_laterale_halteres', 90, s(3, 12, 15)),
  exo('curl_jambe_assis', 90, s(3, 10, 15)),
  exo('extension_corde', 90, s(2, 10, 15)),
])
const FB_B = seance('fb_b', 'Full body B', '', 3, [
  exo('rdl_halteres', 150, s(3, 8, 12, 7)),
  exo('incline_machine', 150, s(3, 8, 12, 7)),
  exo('rowing_machine', 150, s(3, 10, 12, 7)),
  exo('extension_jambes', 90, s(4, 10, 15)),
  exo('elevation_poulie', 90, s(3, 12, 15)),
  exo('curl_halteres', 90, s(3, 10, 12)),
])
const FB_C = seance('fb_c', 'Full body C', '', 5, [
  exo('goblet_squat', 150, s(3, 10, 12, 7)),
  exo('dev_couche_machine', 150, s(4, 8, 12, 7)),
  exo('tirage_horizontal', 150, s(4, 10, 12, 7)),
  exo('curl_jambe_assis', 90, s(2, 10, 15)),
  exo('elevation_machine', 90, s(2, 12, 15)),
  exo('face_pull', 90, s(2, 12, 15)),
  exo('mollets_machine', 90, s(3, 10, 15)),
])

export const PROGRAMMES_TYPES: ProgrammeType[] = [
  {
    id: 'full_body_2',
    nom: 'Full body 2 jours',
    pour: '2 séances par semaine',
    description: 'Tout le corps à chaque séance, surtout des machines et des haltères.',
    seances: [
      { ...FB_B, id: 'fb2_a', nom: 'Full body A', jour: 1 },
      { ...FB_C, id: 'fb2_b', nom: 'Full body B', jour: 4 },
    ],
  },
  {
    id: 'full_body_3',
    nom: 'Full body 3 jours',
    pour: 'Débutant · 3 séances par semaine',
    description: 'Tout le corps à chaque séance, surtout des machines et des haltères. Simple à apprendre.',
    seances: [
      FB_A,
      FB_B,
      FB_C,
    ],
  },
  {
    id: 'haut_bas_4',
    nom: 'Haut / Bas 4 jours',
    pour: 'Avec un peu d’expérience · 4 séances par semaine',
    description: 'Deux séances haut du corps, deux bas du corps, avec les grands mouvements à la barre.',
    seances: [
      seance('hb_haut1', 'Haut 1', '', 1, [
        exo('dev_couche_barre', 180, s(3, 6, 10, 7)),
        exo('tirage_large', 150, s(3, 8, 12)),
        exo('dev_epaules_halteres', 150, s(3, 8, 12)),
        exo('rowing_haltere', 150, s(3, 8, 12)),
        exo('elevation_laterale_halteres', 90, s(3, 12, 15)),
        exo('extension_corde', 90, s(2, 10, 15)),
        exo('curl_halteres', 90, s(2, 10, 12)),
      ]),
      seance('hb_bas1', 'Bas 1', '', 2, [
        exo('squat_barre', 180, s(3, 6, 10, 7)),
        exo('rdl', 180, s(3, 8, 10, 7)),
        exo('extension_jambes', 90, s(3, 10, 15)),
        exo('curl_jambe_assis', 90, s(3, 10, 15)),
        exo('mollets_machine', 90, s(3, 10, 15)),
        exo('crunch_poulie', 90, s(3, 10, 15)),
      ]),
      seance('hb_haut2', 'Haut 2', '', 4, [
        exo('dev_incline_halteres', 150, s(4, 8, 12)),
        exo('tirage_horizontal', 150, s(3, 8, 12)),
        exo('ecarte_poulie', 90, s(3, 12, 15)),
        exo('tractions_assistees', 150, s(3, 6, 10)),
        exo('elevation_poulie', 90, s(4, 12, 15)),
        exo('triceps_tete', 90, s(2, 10, 15)),
        exo('curl_marteau_halteres', 90, s(2, 10, 12)),
      ]),
      seance('hb_bas2', 'Bas 2', '', 5, [
        exo('presse', 150, s(3, 10, 12)),
        exo('hip_thrust_barre', 150, s(3, 8, 12)),
        exo('fentes_halteres', 120, s(2, 10, 12)),
        exo('curl_jambe_allonge', 90, s(3, 10, 15)),
        exo('mollets_assis', 90, s(3, 12, 15)),
        exo('releve_genoux', 90, s(3, 10, 15)),
      ]),
    ],
  },
  // Le programme d'une personne (Blanca : 50 min, mardi et jeudi, pas de cardio car elle fait du padel deux fois par semaine et marche).
  // Version 2 du 20 déc. 2026, écrite par l'utilisateur ; nouveaux identifiants : qui a pris la première garde sa copie et voit celle-ci dans la liste.
  // Livré tant que l'appli reste dans la famille : à retirer ou à refaire avant le Play Store, comme Recompo. Jamais proposé d'office.
  {
    id: 'blanca_v2',
    nom: 'Blanca, 2 jours (v2)',
    pour: '2 séances par semaine · environ 50 min',
    description: 'Jambes, fessiers et dos dans les deux séances, puis les épaules et les bras. Sans cardio : le padel et la marche s’en chargent.',
    sansCycle: true,
    seances: [
      {
        ...seance('bl2_a', 'Blanca A', '', 2, [
          exo('presse', 90, s(3, 10, 15, 7)),
          exo('hip_thrust_smith', 90, s(3, 10, 15, 7)),
          exo('tirage_large', 90, s(3, 10, 15, 7)),
          { ...exo('dev_incline_halteres', 90, s(3, 10, 15, 7)), note: 'Paumes face à face, banc peu incliné.' },
          { ...exo('elevation_laterale_halteres', 60, s(2, 12, 15, 7)), note: 'Charge légère, pas plus haut que les épaules.' },
          exo('gainage', 45, s(3, 30, 30, 7)),
        ]),
        echauffement: ['mobilite_generale', 'chat_vache', 'bras_jambe', 'hanches_fente'],
      },
      {
        ...seance('bl2_b', 'Blanca B', '', 4, [
          { ...exo('rdl_halteres', 90, s(3, 10, 12, 7)), note: 'Haltères légers, dos droit. Demande au coach de te montrer le geste la première fois.' },
          exo('goblet_squat', 90, s(3, 10, 12, 7)),
          { ...exo('fentes_arriere_halteres', 90, s(3, 10, 12, 7)), note: 'Reps par jambe : toutes d’un côté, puis l’autre.' },
          exo('tirage_horizontal', 90, s(3, 10, 15, 7)),
          exo('face_pull', 60, s(2, 12, 15, 7)),
          { ...exo('curl_pupitre', 0, s(2, 12, 15, 7)), note: 'À la machine guidée.', enchaine: true },
          { ...exo('triceps_un_bras', 60, s(2, 12, 15, 7)), note: 'Un bras après l’autre, coude collé, charge légère.' },
          exo('crunch_machine', 60, s(2, 12, 15, 7)),
        ]),
        echauffement: ['mobilite_generale', 'chat_vache', 'bras_jambe', 'hanches_fente'],
      },
    ],
  },
]
