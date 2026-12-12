import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChartNoAxesColumnIncreasing, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { landingPages } from '../../seo/pages';
import { GitHubMark } from '../GitHubMark';

// Pages with a photo hero, where the bar starts transparent.
const heroPaths = new Set(['/', ...landingPages.map(page => page.path)]);

const links = [['Calculate', '/calculator'], ['Docs', '/docs'], ['About', '/about']];

export function Header() {
  const { pathname, hash } = useLocation();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    setOpen(false);
    if (['#grading-scales','#guide','#formulas','#questions'].includes(hash)) document.getElementById(hash.slice(1))?.scrollIntoView();
    else if (!window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
    const sync = () => setScrolled(window.scrollY > 400);
    sync();
    window.addEventListener('scroll', sync);
    const outside = (event: PointerEvent) => {
      if (!(event.target as Element).closest('.topbar')) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => {
      window.removeEventListener('scroll', sync);
      document.removeEventListener('pointerdown', outside);
    };
  }, [pathname, hash]);
  if (pathname === '/print') return null;
  return <header className={'topbar print:hidden ' + (heroPaths.has(pathname) && !scrolled ? 'over-hero' : '')}
    onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}>
    <Link className="wordmark" to="/"><ChartNoAxesColumnIncreasing size={22} strokeWidth={3}/> GradeForge</Link>
    <nav id="navigation" aria-label="Primary" data-open={open}>
      {links.map(([label, url]) => <Link key={url} to={url} onClick={() => setOpen(false)}
        aria-current={url === pathname ? 'page' : undefined}>{label}</Link>)}
    </nav>
    <div className="nav-tools">
      <button onClick={toggleTheme} aria-label="Toggle dark mode" id="theme-toggle">{theme === 'dark' ? <Sun size={17}/> : <Moon size={17}/>}</button>
      <a href="https://github.com/poorvith-mp/gradeforge" aria-label="GradeForge on GitHub"><GitHubMark/><span>GitHub</span></a>
      <button className="menu-trigger" aria-label="Menu" aria-expanded={open} aria-controls="navigation" onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
    </div>
  </header>;
}