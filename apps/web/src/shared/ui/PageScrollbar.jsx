import { useLayoutEffect, useRef } from 'react';

// Keep the document as the scroll container so anchors, keyboard and wheel still work natively.
export function PageScrollbar() {
  const trackRef = useRef(null);
  const thumbRef = useRef(null);
  const dragOffset = useRef(null);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const track = trackRef.current;
    const thumb = thumbRef.current;
    root.classList.add('has-page-scrollbar');

    function positionThumb() {
      const travel = track.clientHeight - thumb.offsetHeight;
      const range = root.scrollHeight - root.clientHeight;
      const progress = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
      thumb.style.transform = `translateY(${travel * progress}px)`;
    }

    function measure() {
      const viewport = root.clientHeight;
      track.hidden = root.scrollHeight <= viewport || getComputedStyle(root).overflowY === 'hidden';
      if (!track.hidden) {
        thumb.style.height = `${Math.max(32, track.clientHeight * viewport / root.scrollHeight)}px`;
        positionThumb();
      }
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    observer.observe(root);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', positionThumb, { passive: true });
    return () => {
      root.classList.remove('has-page-scrollbar');
      observer.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', positionThumb);
    };
  }, []);

  function onPointerDown(event) {
    if (event.button !== 0 || !event.isPrimary) return;
    const thumb = thumbRef.current.getBoundingClientRect();
    if (event.clientY < thumb.top || event.clientY >= thumb.bottom) {
      window.scrollBy(0, (event.clientY < thumb.top ? -1 : 1) * document.documentElement.clientHeight);
      return;
    }
    dragOffset.current = event.clientY - thumb.top;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  }

  function onPointerMove(event) {
    if (dragOffset.current === null || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const track = event.currentTarget.getBoundingClientRect();
    const travel = track.height - thumbRef.current.offsetHeight;
    if (travel <= 0) return;
    const root = document.documentElement;
    const fraction = (event.clientY - track.top - dragOffset.current) / travel;
    window.scrollTo(0, fraction * (root.scrollHeight - root.clientHeight));
  }

  return (
    <div ref={trackRef} className="page-scrollbar" aria-hidden="true" hidden
      onPointerDown={onPointerDown} onPointerMove={onPointerMove}
      onLostPointerCapture={() => { dragOffset.current = null; }}>
      <div ref={thumbRef} className="page-scrollbar__thumb" />
    </div>
  );
}
