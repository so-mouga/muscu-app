/** Adresse d'un dessin : livré avec l'appli (`dessins/…`) ou photo prise par la personne (data URL). */
export const srcDessin = (image: string) => (/^(data:|blob:|https?:|\/|\.\/)/.test(image) ? image : import.meta.env.BASE_URL + image)

/** Dessin d'un mouvement, sur fond blanc (les dessins sont faits pour un fond clair) ; une case vide s'il n'y en a pas. */
export default function Dessin({ image, taille, large, onClick, video }: { image?: string; taille?: number; /** Bandeau sur toute la largeur. */ large?: boolean; onClick?: () => void; /** Un appui ouvre la vidéo : « ▶ Vidéo » posé sur le bandeau, un petit ▶ sur la vignette. */ video?: boolean }) {
  const style = large ? undefined : { width: taille ?? 52, height: taille ?? 52 }
  // Une vidéo mais pas de dessin : le bouton seul, sinon la vidéo ne se verrait que dans le ⓘ.
  if (!image && video && onClick)
    return (
      <button type="button" className={large ? 'btn plein video-seule' : 'dessin vide video-seule'} style={style} onClick={onClick} aria-label="Voir la vidéo du mouvement">
        <span className="dessin-lecture" />
        {large && 'Vidéo'}
      </button>
    )
  if (!image) return large ? null : <span className="dessin vide" style={style} />
  const img = (
    <>
      <img src={srcDessin(image)} alt="" />
      {video && onClick && (large ? <span className="dessin-video-btn"><span className="dessin-lecture" />Vidéo</span> : <span className="dessin-lecture mini" />)}
    </>
  )
  return onClick ? (
    <button type="button" className={'dessin' + (large ? ' large' : '')} style={style} onClick={onClick} aria-label={video ? 'Voir la vidéo du mouvement' : 'Voir le dessin en grand'}>
      {img}
    </button>
  ) : (
    <span className={'dessin' + (large ? ' large' : '')} style={style}>
      {img}
    </span>
  )
}
