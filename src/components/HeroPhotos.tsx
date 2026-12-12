import { useRef } from 'react';
import { heroPhotos as photos } from '../seo/pages';

// Campus photo behind the hero, one per sample scale. Files live in public/hero/.
export function HeroPhotos({ id }: { id: string }) {
  // Only photos the visitor has picked are rendered, so only those download. Earlier ones stay for the cross-fade.
  const seen = useRef(new Set<string>());
  if (photos[id]) seen.current.add(id);
  return <div className="hero-photos" aria-hidden="true">
    {[...seen.current].map(key => <picture key={key} data-active={key === id}>
      <source media="(max-width: 760px)" srcSet={`/hero/${photos[key]}-mobile.webp`}/>
      <img src={`/hero/${photos[key]}-desktop.webp`} alt="" decoding="async"/>
    </picture>)}
  </div>;
}
