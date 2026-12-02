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
  // Version courte du programme qui suit (2 déc. 2026) : pour commencer, sans les mouvements techniques. Même réserve avant le Play Store.
  {
    id: 'force_circuits_court',
    nom: 'Force et circuits, version courte',
    pour: 'Pour commencer · 1 séance par semaine, environ 35 min',
    description: 'Quatre exercices de force en 2 séries, puis un circuit facile de 8 minutes. Le téléphone donne la suite.',
    sansCycle: true,
    seances: [
      {
        ...seance('fcc_a', 'Force et circuits, courte', '', 3, [
          { ...exo('gainage', 15, s(3, 8, 8, 7)), reposApres: 60 },
          exo('presse', 60, s(2, 10, 12, 7)),
          exo('tirage_large', 60, s(2, 10, 12, 7)),
          exo('extension_corde', 60, s(2, 10, 12, 7)),
          exo('elevation_laterale_halteres', 60, s(2, 10, 12, 7)),
        ]),
        echauffement: ['mobilite_generale', 'chat_vache', 'bras_jambe', 'chevilles_cercles', 'hanches_fente'],
        circuits: [
          {
            id: 'fcc_c1',
            nom: 'Circuit',
            type: 'minute',
            minutes: 0,
            tours: 2,
            mouvements: [
              { nom: 'Machine tranquille', detail: 'rameur ou vélo' },
              { nom: '8 sit-ups', image: 'dessins/situps.jpg' },
              { nom: 'Machine tranquille', detail: 'rameur ou vélo' },
              { nom: '10 montées de genoux', image: 'dessins/genoux.jpg' },
            ],
          },
        ],
      },
    ],
  },
  // Le programme d'une personne (la femme de l'auteur, fiche de son coach, 17 nov. 2026), livré tant que l'appli reste
  // dans la famille : à retirer ou à refaire avant le Play Store, comme Recompo. Jamais proposé d'office.
  {
    id: 'force_circuits',
    nom: 'Force et circuits',
    pour: '1 séance par semaine · force, puis circuits',
    description: 'Six exercices de force en 3 × 12, puis trois circuits chronométrés. Le téléphone donne la suite.',
    sansCycle: true,
    seances: [
      {
        ...seance('fc_a', 'Force et circuits', '', 3, [
          { ...exo('gainage', 15, s(4, 8, 8)), reposApres: 60 },
          exo('tirage_large', 60, s(3, 12, 12)),
          exo('tirage_horizontal', 60, s(3, 12, 12)),
          exo('extension_jambes', 60, s(3, 12, 12)),
          exo('presse', 60, s(3, 12, 12)),
          exo('extension_corde', 60, s(3, 12, 12)),
          exo('elevation_laterale_halteres', 60, s(3, 12, 12)),
        ]),
        echauffement: ['mobilite_generale', 'chat_vache', 'bras_jambe', 'chevilles_cercles', 'hanches_fente'],
        circuits: [
          {
            id: 'fc_c1',
            nom: 'Circuit 1',
            type: 'duree',
            minutes: 12,
            tours: 1,
            mouvements: [
              { nom: '12 thrusters', detail: 'haltères', image: 'dessins/thrusters.jpg' },
              { nom: '12 soulevés de terre + curl', detail: 'haltères', image: 'dessins/souleve.jpg' },
              { nom: '12 sit-ups', image: 'dessins/situps.jpg' },
            ],
          },
          {
            id: 'fc_c2',
            nom: 'Circuit 2',
            type: 'duree',
            minutes: 12,
            tours: 1,
            mouvements: [
              { nom: '12 kettlebell swings', image: 'dessins/swings.jpg' },
              { nom: '12 squats + tirage menton', detail: 'kettlebell', image: 'dessins/menton.jpg' },
              { nom: '12 montées de genoux', image: 'dessins/genoux.jpg' },
            ],
          },
          {
            id: 'fc_c3',
            nom: 'Circuit 3',
            type: 'minute',
            minutes: 0,
            tours: 3,
            mouvements: [
              { nom: 'Machine : 8 à 10 kcal', detail: 'rameur, vélo ou skierg' },
              { nom: '12 sit-ups', image: 'dessins/situps.jpg' },
              { nom: 'Machine : 8 à 10 kcal', detail: 'rameur, vélo ou skierg' },
              { nom: '10 montées de genoux', image: 'dessins/genoux.jpg' },
            ],
          },
        ],
      },
    ],
  },
]
