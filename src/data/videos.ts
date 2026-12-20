/**
 * Vidéo YouTube du mouvement, par identifiant d'exercice (15 déc. 2026, demande de l'utilisateur pour Blanca,
 * qui comprend mal certains dessins). En espagnol, sa langue ; des Shorts de préférence (pas de pub au début,
 * plus grands à l'écran), regardés par Gemini (moi, je ne vois pas les vidéos) et validés par l'utilisateur.
 * Jamais copiées dans l'appli (droits d'auteur, poids) : intégrées depuis YouTube, donc il faut du réseau.
 * Rangées à part du catalogue : une version modifiée d'un exercice de base garde son identifiant, donc sa vidéo.
 */
export interface VideoExo {
  /** Identifiant YouTube. */
  youtube: string
  /** Chaîne qui l'a faite, citée sous la vidéo. */
  auteur: string
  /** Short YouTube : filmé en hauteur, sans pub avant ; la fenêtre passe en hauteur. */
  short?: boolean
}

export const VIDEOS: Record<string, VideoExo> = {
  presse: { youtube: 'cMK4Q-aQJxY', auteur: 'Priscilla_bc', short: true },
  tirage_large: { youtube: '-MS6Z88wv5I', auteur: 'Priscilla_bc', short: true },
  tirage_horizontal: { youtube: 'IoYs1QwBN_Q', auteur: 'Priscilla_bc', short: true },
  dev_incline_halteres: { youtube: 'j9VM-UbJpao', auteur: 'Natalie Nourish & Lift', short: true },
  elevation_laterale_halteres: { youtube: 'dd9xo-_ahCg', auteur: 'Priscilla_bc', short: true },
  extension_corde: { youtube: 'c8Ewj6sLuSs', auteur: 'Priscilla_bc', short: true },
  gainage: { youtube: 'OY1Arkll11Q', auteur: 'Cris Provecho', short: true },
  rdl_halteres: { youtube: 'lOEVeXUGk1A', auteur: 'Profecrisss', short: true },
  face_pull: { youtube: '_xhDHyd7gv0', auteur: 'Priscilla_bc', short: true },
  curl_pupitre: { youtube: 'uKFasGZJGb8', auteur: 'Sergio Alonso Perez', short: true },
  crunch_poulie: { youtube: 'Rbv92fjUPsE', auteur: 'Priscilla_bc', short: true },
  hip_thrust_smith: { youtube: 'lc7GoD71GvQ', auteur: 'Whatever Fit', short: true },
  fentes_arriere_halteres: { youtube: 'vyKrTsiInQo', auteur: 'Jorge Urieta Personal Trainer', short: true },
  goblet_squat: { youtube: 'pSnkNE2TOSQ', auteur: 'Marina Borreguero', short: true },
  triceps_un_bras: { youtube: 'lwgEIUATWhg', auteur: 'Valentínfitnesscoach', short: true },
  // Programme de l'utilisateur (20 déc. 2026), regardées par Gemini. La presse garde celle de Blanca (horizontale), par choix de l'utilisateur.
  butterfly: { youtube: 'OEFE0zNYNVo', auteur: 'FitZone UK', short: true },
  smith_incline: { youtube: '8fCmBGqauKA', auteur: 'SBM-coaching', short: true },
  elevation_poulie: { youtube: 'jvurcO6eP9g', auteur: 'ACN Coach sportif', short: true },
  curl_jambe_allonge: { youtube: '4ag0D5P-fyQ', auteur: 'CorsicaGym', short: true },
  rdl: { youtube: 'g5u75sgpn04', auteur: 'Sennergy Health Training', short: true },
  extension_jambes: { youtube: 't8--Y-pjTmg', auteur: 'Arbour Athletics', short: true },
  tractions: { youtube: 't1QcsNNVUOY', auteur: 'PMAx Performance', short: true },
  super_row: { youtube: 'BinxVXhDwv4', auteur: 'Vargas Orane', short: true },
  incline_machine: { youtube: 'e_AVttfl4j8', auteur: 'ACN Coach sportif', short: true },
  bras_tendus: { youtube: 'E56eLWKDtBA', auteur: 'Vargas Orane', short: true },
  elevation_machine: { youtube: 'KDAayn6SQKA', auteur: 'FITBROTHERS', short: true },
  curl_araignee: { youtube: 'AIzuEbv1Wak', auteur: 'Antony Tommasino', short: true },
  tirage_vertical_v: { youtube: 'HFz669McI-o', auteur: 'Nattraining', short: true },
  dips_machine: { youtube: '4JZfrrqz6iw', auteur: 'Lyfta', short: true },
  triceps_tete: { youtube: '1Y6uIOnIY88', auteur: 'GymAdapt AI', short: true },
  curl_marteau: { youtube: 'vf5OO9uqs0g', auteur: 'Kev Dyz', short: true },
  crunch_machine: { youtube: 'l98-SYsMO0s', auteur: 'Alex Moreno Trainer', short: true },
}

export const videoDe = (exoId: string): VideoExo | undefined => VIDEOS[exoId]
