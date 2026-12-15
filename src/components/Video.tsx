import { X } from 'lucide-react'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import type { VideoExo } from '../data/videos'
import { useRetour } from '../lib/nav'
import type { Exercice } from '../types'
import { srcDessin } from './Dessin'

/** La vidéo du mouvement, en boucle et sans le son (la langue ne compte pas), sans quitter l'appli. */
export function LecteurVideo({ video }: { video: VideoExo }) {
  const id = video.youtube
  const src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&playsinline=1&rel=0&modestbranding=1`
  return (
    <div className="pile" style={{ gap: 'var(--e2)' }}>
      <div className={'cadre-video' + (video.short ? ' haut' : '')}>
        <iframe src={src} title="Vidéo du mouvement" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      </div>
      <div className="faible petit-texte">En boucle, sans le son · vidéo de {video.auteur} sur YouTube</div>
    </div>
  )
}

/** Fenêtre du bas : la vidéo, et le dessin à un appui. Le chrono de la séance continue derrière. */
export default function FenetreVideo({ exo, video, onFermer }: { exo: Exercice; video: VideoExo; onFermer: () => void }) {
  const [vue, setVue] = useState<'video' | 'dessin'>('video')
  useRetour(true, onFermer)
  return createPortal(
    <div className="modal-fond" onClick={onFermer}>
      <div className="modal pile" onClick={(e) => e.stopPropagation()}>
        <div className="ligne entre" style={{ alignItems: 'flex-start' }}>
          <h2 style={{ minWidth: 0 }}>{exo.nom}</h2>
          <button className="btn-fermer" aria-label="Fermer" onClick={onFermer}>
            <X size={22} />
          </button>
        </div>
        {exo.image && (
          <div className="choix-video" role="tablist">
            <button type="button" role="tab" aria-selected={vue === 'video'} className={vue === 'video' ? 'on' : ''} onClick={() => setVue('video')}>
              Vidéo
            </button>
            <button type="button" role="tab" aria-selected={vue === 'dessin'} className={vue === 'dessin' ? 'on' : ''} onClick={() => setVue('dessin')}>
              Dessin
            </button>
          </div>
        )}
        {vue === 'video' || !exo.image ? (
          <LecteurVideo video={video} />
        ) : (
          <div className={'cadre-video dessin-video' + (video.short ? ' haut' : '')}>
            <img src={srcDessin(exo.image)} alt={exo.nom} />
          </div>
        )}
        <button className="btn plein" onClick={onFermer}>
          Fermer
        </button>
      </div>
    </div>,
    document.body
  )
}
