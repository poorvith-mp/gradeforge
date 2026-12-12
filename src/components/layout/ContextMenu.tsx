import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Calculator, Copy, ExternalLink, Link2, Moon, RotateCw, Share2, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { GitHubMark } from '../GitHubMark';

interface Item { label: string; icon: ReactNode; run: () => void }
interface Open { x: number; y: number; groups: Item[][] }

// The site's own right-click menu, on mouse and pen devices. The browser's menu still opens in text fields
// and with Shift + right-click. Nothing here leaves the browser except the links the visitor opens.
export function ContextMenu() {
  const [menu, setMenu] = useState<Open | null>(null);
  const [toast, setToast] = useState('');
  const box = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();

  const close = (refocus = false) => {
    setMenu(null);
    if (refocus) returnFocus.current?.focus();
  };
  const say = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(''), 1800);
  };
  const copy = (text: string, done: string) => { navigator.clipboard?.writeText(text).then(() => say(done), () => say('Could not copy')); };

  useEffect(() => {
    const onContextMenu = (event: MouseEvent) => {
      const target = event.target as Element;
      if (event.shiftKey || !window.matchMedia('(pointer: fine)').matches) return;
      if (target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return;
      event.preventDefault();
      returnFocus.current = document.activeElement as HTMLElement;
      const selection = window.getSelection()?.toString().trim() ?? '';
      const link = target.closest('a[href]') as HTMLAnchorElement | null;
      const groups: Item[][] = [];
      if (link) groups.push([
        { label: 'Open link in new tab', icon: <ExternalLink size={16} />, run: () => window.open(link.href, '_blank', 'noopener') },
        { label: 'Copy link address', icon: <Link2 size={16} />, run: () => copy(link.href, 'Link copied') },
      ]);
      if (selection) groups.push([{ label: 'Copy', icon: <Copy size={16} />, run: () => copy(selection, 'Copied') }]);
      groups.push([
        { label: 'Back', icon: <ArrowLeft size={16} />, run: () => navigate(-1) },
        { label: 'Forward', icon: <ArrowRight size={16} />, run: () => navigate(1) },
        { label: 'Reload', icon: <RotateCw size={16} />, run: () => window.location.reload() },
      ]);
      const page: Item[] = [{ label: 'Copy page link', icon: <Link2 size={16} />, run: () => copy(window.location.href, 'Page link copied') }];
      if (typeof navigator.share === 'function') page.push({ label: 'Share page', icon: <Share2 size={16} />, run: () => { navigator.share({ title: document.title, url: window.location.href }).catch(() => {}); } });
      groups.push(page);
      groups.push([
        { label: 'Open calculator', icon: <Calculator size={16} />, run: () => navigate('/calculator') },
        { label: 'Docs and formulas', icon: <BookOpen size={16} />, run: () => navigate('/docs') },
      ]);
      groups.push([
        { label: 'GradeForge on GitHub', icon: <GitHubMark size={16} />, run: () => window.open('https://github.com/poorvith-mp/gradeforge', '_blank', 'noopener') },
      ]);
      setMenu({ x: event.clientX, y: event.clientY, groups });
    };
    document.addEventListener('contextmenu', onContextMenu);
    return () => document.removeEventListener('contextmenu', onContextMenu);
  }, [navigate]);

  // Keep the menu inside the window, focus its first item, and close it on outside click, scroll or resize.
  useEffect(() => {
    if (!menu || !box.current) return;
    const el = box.current;
    const { width, height } = el.getBoundingClientRect();
    el.style.left = `${Math.max(8, Math.min(menu.x, window.innerWidth - width - 8))}px`;
    el.style.top = `${Math.max(8, Math.min(menu.y, window.innerHeight - height - 8))}px`;
    el.querySelector<HTMLButtonElement>('[role=menuitem]')?.focus();
    const outside = (event: PointerEvent) => { if (!el.contains(event.target as Node)) close(); };
    const dismiss = () => close();
    document.addEventListener('pointerdown', outside);
    window.addEventListener('scroll', dismiss, { passive: true });
    window.addEventListener('resize', dismiss);
    window.addEventListener('blur', dismiss);
    return () => {
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('scroll', dismiss);
      window.removeEventListener('resize', dismiss);
      window.removeEventListener('blur', dismiss);
    };
  }, [menu]);

  useEffect(() => close(), [pathname]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const items = [...(box.current?.querySelectorAll<HTMLButtonElement>('[role=menuitem]') ?? [])];
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    const go = (i: number) => { event.preventDefault(); items[(i + items.length) % items.length]?.focus(); };
    if (event.key === 'Escape' || event.key === 'Tab') { event.preventDefault(); close(true); }
    else if (event.key === 'ArrowDown') go(at + 1);
    else if (event.key === 'ArrowUp') go(at - 1);
    else if (event.key === 'Home') go(0);
    else if (event.key === 'End') go(items.length - 1);
  };

  const themeItem: Item = theme === 'dark'
    ? { label: 'Switch to light mode', icon: <Sun size={16} />, run: toggleTheme }
    : { label: 'Switch to dark mode', icon: <Moon size={16} />, run: toggleTheme };

  return <>
    {menu && <div ref={box} className="ctx-menu" role="menu" aria-label="Page menu" onKeyDown={onKeyDown}
      onContextMenu={event => event.preventDefault()}>
      {[...menu.groups.slice(0, -1), [themeItem], ...menu.groups.slice(-1)].map((group, g) =>
        <div key={g} role="group">
          {group.map(item => <button key={item.label} type="button" role="menuitem" tabIndex={-1}
            onClick={() => { close(); item.run(); }}>{item.icon}<span>{item.label}</span></button>)}
        </div>)}
      <p>Shift + right-click for the browser menu</p>
    </div>}
    <div className="ctx-toast" role="status" aria-live="polite" data-show={toast ? 'true' : undefined}>{toast}</div>
  </>;
}
