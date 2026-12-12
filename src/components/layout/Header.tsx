import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChartNoAxesColumnIncreasing, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { landingPages } from '../../seo/pages';

// Pages with a photo hero, where the bar starts transparent.
const heroPaths = new Set(['/', ...landingPages.map(page => page.path)]);

// GitHub mark (Hugeicons stroke style, to match the lucide icons; lucide 1.x ships no brand icons).
const GitHubMark = () => <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 20.5675C6.57143 21.7248 3.71429 20.5675 2 17"/><path d="M10 22V18.7579C10 18.1596 10.1839 17.6396 10.4804 17.1699C10.6838 16.8476 10.5445 16.3904 10.1771 16.2894C7.13394 15.4528 5 14.1077 5 9.64606C5 8.48611 5.38005 7.39556 6.04811 6.4464C6.21437 6.21018 6.29749 6.09208 6.31748 5.9851C6.33746 5.87813 6.30272 5.73852 6.23322 5.45932C5.95038 4.32292 5.96871 3.11619 6.39322 2.02823C6.39322 2.02823 7.27042 1.74242 9.26698 2.98969C9.72282 3.27447 9.95075 3.41686 10.1515 3.44871C10.3522 3.48056 10.6206 3.41384 11.1573 3.28041C11.8913 3.09795 12.6476 3 13.5 3C14.3524 3 15.1087 3.09795 15.8427 3.28041C16.3794 3.41384 16.6478 3.48056 16.8485 3.44871C17.0493 3.41686 17.2772 3.27447 17.733 2.98969C19.7296 1.74242 20.6068 2.02823 20.6068 2.02823C21.0313 3.11619 21.0496 4.32292 20.7668 5.45932C20.6973 5.73852 20.6625 5.87813 20.6825 5.9851C20.7025 6.09207 20.7856 6.21019 20.9519 6.4464C21.6199 7.39556 22 8.48611 22 9.64606C22 14.1077 19.8661 15.4528 16.8229 16.2894C16.4555 16.3904 16.3162 16.8476 16.5196 17.1699C16.8161 17.6396 17 18.1596 17 18.7579V22"/></svg>;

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
