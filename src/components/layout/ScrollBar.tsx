import { useEffect, useRef } from 'react';

// The site's own page scrollbar. The browser's is hidden in index.css; the page still scrolls with
// wheel, touch and keys. The thumb shows while scrolling or when the pointer is near it, and can be
// dragged or clicked on the track (mouse and pen only).
export function ScrollBar() {
  const track = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const doc = document.documentElement;
    let frame = 0;
    let idle = 0;
    const geometry = () => {
      const view = window.innerHeight;
      const total = doc.scrollHeight;
      const size = Math.max(36, (view * view) / total);
      return { view, total, size, range: view - size, scrollable: total - view };
    };
    const draw = () => {
      frame = 0;
      const { size, range, scrollable } = geometry();
      if (!track.current || !thumb.current) return;
      track.current.hidden = scrollable <= 1;
      thumb.current.style.height = `${size}px`;
      thumb.current.style.transform = `translateY(${scrollable > 0 ? (window.scrollY / scrollable) * range : 0}px)`;
    };
    const update = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const wake = () => {
      track.current?.setAttribute('data-active', 'true');
      clearTimeout(idle);
      idle = window.setTimeout(() => track.current?.removeAttribute('data-active'), 1100);
    };
    const onScroll = () => { update(); wake(); };

    // Drag the thumb; click the track to jump there.
    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || event.pointerType === 'touch' || !track.current || !thumb.current) return;
      event.preventDefault();
      const { size, range, scrollable } = geometry();
      const ratio = range > 0 ? scrollable / range : 0;
      if (event.target !== thumb.current) {
        const y = event.clientY - track.current.getBoundingClientRect().top - size / 2;
        window.scrollTo({ top: y * ratio });
      }
      const startY = event.clientY;
      const startScroll = window.scrollY;
      track.current.setAttribute('data-dragging', 'true');
      track.current.setPointerCapture(event.pointerId);
      const move = (e: PointerEvent) => window.scrollTo({ top: startScroll + (e.clientY - startY) * ratio });
      const up = () => {
        track.current?.removeAttribute('data-dragging');
        track.current?.removeEventListener('pointermove', move);
        track.current?.removeEventListener('pointerup', up);
        track.current?.removeEventListener('pointercancel', up);
      };
      track.current.addEventListener('pointermove', move);
      track.current.addEventListener('pointerup', up);
      track.current.addEventListener('pointercancel', up);
    };

    const resize = new ResizeObserver(update);
    resize.observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', update);
    const el = track.current;
    el?.addEventListener('pointerdown', onPointerDown);
    el?.addEventListener('pointerenter', wake);
    update();
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(idle);
      resize.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', update);
      el?.removeEventListener('pointerdown', onPointerDown);
      el?.removeEventListener('pointerenter', wake);
    };
  }, []);

  return <div ref={track} className="scroll-track print:hidden" aria-hidden="true"><div ref={thumb} className="scroll-thumb" /></div>;
}
