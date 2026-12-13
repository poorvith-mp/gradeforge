import { useEffect, useState, useSyncExternalStore } from 'react';
import { Pause, Play } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { checkPageSpeed, fallBackToStill, getDemoTier, subscribeDemoTier } from '../utils/demoMedia';

const PHONE = '(max-width: 760px)';
const STALL_MS = 30000;
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// A product demo: the still (in public/media) shows at once; the 60 fps loop (also public/media)
// fades in over it once the still has loaded. Desktop and mobile cuts, matched to the site theme.
// Slow connections, reduced motion and the pause button keep the still.
// `compact` always uses the mobile cut (for narrow cards on wide screens, as the asset notes advise).
export function DemoLoop({ demo, alt, compact = false, className = '' }: { demo: string; alt: string; compact?: boolean; className?: string }) {
  const { theme } = useTheme();
  const tier = useSyncExternalStore(subscribeDemoTier, getDemoTier, getDemoTier);
  const [paused, setPaused] = useState(reducedMotion);
  const [stillDone, setStillDone] = useState(false);
  const [ready, setReady] = useState(false);
  const base = `/media/${demo}`;
  const file = (layout: string, kind: string) => `${base}/${layout}/${theme}-${kind}.webp`;
  const wide = compact ? 'mobile' : 'desktop';
  const size = compact ? { width: 780, height: 1040 } : { width: 1440, height: 810 };
  const canLoop = tier === 'loop';
  const playing = canLoop && !paused && stillDone;

  useEffect(() => { setReady(false); }, [theme]);
  useEffect(() => {
    if (!playing || ready) return undefined;
    const timer = setTimeout(fallBackToStill, STALL_MS);
    return () => clearTimeout(timer);
  }, [playing, ready]);

  return (
    <figure className={`demo-loop ${className}`} data-ready={(playing && ready) || undefined}>
      <picture>
        {!compact && <source media={PHONE} srcSet={file('mobile', 'static')} width={780} height={1040} />}
        <img src={file(wide, 'static')} alt={alt} {...size} loading="lazy" decoding="async"
          onLoad={() => { checkPageSpeed(); setStillDone(true); }} />
      </picture>
      {playing && (
        <picture key={theme}>
          {!compact && <source media={PHONE} srcSet={file('mobile', '60fps')} width={780} height={1040} />}
          <img className="demo-loop-motion" src={file(wide, '60fps')} alt="" {...size} decoding="async"
            onLoad={() => setReady(true)} onError={fallBackToStill} />
        </picture>
      )}
      {canLoop && (
        <button type="button" className="demo-loop-toggle" aria-label={paused ? 'Play demo' : 'Pause demo'} title={paused ? 'Play demo' : 'Pause demo'} onClick={() => setPaused(!paused)}>
          {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
        </button>
      )}
    </figure>
  );
}
