/**
 * Vidéo YouTube du mouvement, par identifiant d'exercice (15 déc. 2026, demande de l'utilisateur pour Blanca,
 * qui comprend mal certains dessins ; en espagnol, sa langue, moins d'une minute, choisies par l'IA et validées par l'utilisateur).
 * Jamais copiées dans l'appli (droits d'auteur, poids) : intégrées depuis YouTube, donc il faut du réseau.
 * Rangées à part du catalogue : une version modifiée d'un exercice de base garde son identifiant, donc sa vidéo.
 */
export interface VideoExo {
  /** Identifiant YouTube. */
  youtube: string
  /** Chaîne qui l'a faite, citée sous la vidéo. */
  auteur: string
}

export const VIDEOS: Record<string, VideoExo> = {
  presse: { youtube: 'XPcNdeC-STc', auteur: 'Manuel Escalera' },
  tirage_large: { youtube: 'YhUPIm4scdA', auteur: 'Vitar Club' },
  tirage_horizontal: { youtube: 'IFGBglEKLm8', auteur: 'Andrés López Performance' },
  dev_incline_halteres: { youtube: 'Gj-qmf8kd4E', auteur: 'Men’s Health España' },
  elevation_laterale_halteres: { youtube: 'V3LaKO8iZUE', auteur: 'Your House Fitness' },
  extension_corde: { youtube: 'Fv7v6IAHc0I', auteur: 'Vitar Club' },
  gainage: { youtube: 'YVPHj8I0QqQ', auteur: 'Educación Física MC' },
  rdl_halteres: { youtube: 'x7W2BOKWWKs', auteur: 'Carlos Ruiz' },
  face_pull: { youtube: 'xiyvM5O11Dc', auteur: 'IvoPhysical' },
  curl_pupitre: { youtube: '8uPG5af7Y8g', auteur: 'Rodrigo Bermejo Trainer' },
  crunch_machine: { youtube: 'SpeCtsXs40I', auteur: 'Método Lázaro' },
}

export const videoDe = (exoId: string): VideoExo | undefined => VIDEOS[exoId]
