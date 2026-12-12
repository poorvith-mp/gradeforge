import { useRef } from 'react';
import { heroPhotos as photos } from '../seo/pages';
import { useTheme } from '../context/ThemeContext';

// Campus photo behind the hero, one per sample scale and theme: night shots in dark mode, day shots in light mode.
// Files live in public/hero/ as <stem>-<desktop|mobile>[-light].webp.
export function HeroPhotos({ id }: { id: string }) {
  const { theme } = useTheme();
  const active = `${id}|${theme}`;
  // Only photos the visitor has seen are rendered, so only those download. Earlier ones stay for the cross-fade.
  const seen = useRef(new Set<string>());
  if (photos[id]) seen.current.add(active);
  return <div className="hero-photos" aria-hidden="true">
    {[...seen.current].map(key => {
      const [scale, mode] = key.split('|');
      const suffix = mode === 'light' ? '-light' : '';
      return <picture key={key} data-active={key === active}>
        <source media="(max-width: 760px)" srcSet={`/hero/${photos[scale]}-mobile${suffix}.webp`}/>
        <img src={`/hero/${photos[scale]}-desktop${suffix}.webp`} alt="" decoding="async"/>
      </picture>;
    })}
  </div>;
}
