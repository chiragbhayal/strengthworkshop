import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const SLIDE_DELAY_MS = 1000;

export default function CompetitionGallery({ photos }) {
  const track = useRef(null);
  const drag = useRef(null);
  const dimensions = useRef({ step: 0, cycle: 0 });
  const settleTimer = useRef(null);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [touching, setTouching] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const running = !reducedMotion && !focused && !dragging && !touching && visible;

  useLayoutEffect(() => {
    const el = track.current;
    let previousWidth = 0;
    const resize = () => {
      if (el.clientWidth === previousWidth) return;
      previousWidth = el.clientWidth;
      const card = el.querySelector('figure');
      if (!card) return;
      const old = dimensions.current;
      const index = old.step ? Math.round((el.scrollLeft - old.cycle) / old.step) : 0;
      const step = card.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap);
      const cycle = step * photos.length;
      dimensions.current = { step, cycle };
      el.scrollTo({ left: cycle + ((index % photos.length + photos.length) % photos.length) * step, behavior: 'instant' });
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearTimeout(settleTimer.current);
    };
  }, [photos.length]);

  function normalizePosition() {
    const el = track.current;
    const { cycle } = dimensions.current;
    if (!el || !cycle || drag.current) return;
    if (el.scrollLeft < cycle - 1 || el.scrollLeft >= cycle * 2 - 1) {
      let offset = ((el.scrollLeft - cycle) % cycle + cycle) % cycle;
      if (offset < 1 || cycle - offset < 1) offset = 0;
      // The adjacent copies look identical, so this reset is invisible.
      el.scrollTo({ left: cycle + offset, behavior: 'instant' });
    }
  }

  function finishScroll() {
    normalizePosition();
    setScrolling(false);
  }

  function scheduleNormalize() {
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(finishScroll, 180);
  }

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    media.addEventListener('change', update);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(track.current);
    const el = track.current;
    el.addEventListener('scrollend', finishScroll);
    return () => {
      media.removeEventListener('change', update);
      observer.disconnect();
      el.removeEventListener('scrollend', finishScroll);
    };
  }, []);

  function move(direction) {
    const el = track.current;
    normalizePosition();
    setScrolling(true);
    el.scrollTo({ left: el.scrollLeft + direction * dimensions.current.step, behavior: reducedMotion ? 'instant' : 'smooth' });
  }

  useEffect(() => {
    if (!running || scrolling) return;
    // Start a fresh one-second pause after the previous slide settles.
    const timer = window.setInterval(() => {
      if (!document.hidden) move(1);
    }, SLIDE_DELAY_MS);
    return () => window.clearInterval(timer);
  }, [running, scrolling]);

  function endDrag(event) {
    drag.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    scheduleNormalize();
  }

  return (
    <div
      className="competition-gallery"
      ref={track}
      role="region"
      aria-roledescription="carousel"
      aria-label="Powerlifting competition photos"
      tabIndex={0}
      data-dragging={dragging || undefined}
      data-auto-running={running || undefined}
      data-slide-moving={scrolling || undefined}
      onScroll={() => {
        setScrolling(true);
        scheduleNormalize();
      }}
      onTouchStart={() => setTouching(true)}
      onTouchEnd={() => setTouching(false)}
      onTouchCancel={() => setTouching(false)}
      onFocusCapture={(event) => setFocused(event.target.matches(':focus-visible'))}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          event.currentTarget.focus();
          setFocused(true);
          move(event.key === 'ArrowRight' ? 1 : -1);
        }
      }}
      onPointerDown={(event) => {
        setFocused(false);
        if (event.pointerType !== 'mouse' || event.button !== 0) return;
        drag.current = { x: event.clientX, left: event.currentTarget.scrollLeft };
        setDragging(true);
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (!drag.current) return;
        event.preventDefault();
        event.currentTarget.scrollLeft = drag.current.left + drag.current.x - event.clientX;
      }}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={() => { drag.current = null; setDragging(false); }}

    >
      {[0, 1, 2].flatMap((copy) => photos.map((photo, i) => (
        <figure key={`${copy}-${photo.src}`} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${photos.length}`} aria-hidden={copy !== 1 || undefined} data-copy={copy} data-photo-index={i}>
          <div className="competition-photo">
            <img src={photo.src} alt={copy === 1 ? photo.alt : ''} width={photo.width} height={photo.height} loading="lazy" decoding="async" style={{ objectFit: photo.fit || 'contain' }} draggable="false" />
          </div>
          <figcaption><span>{String(i + 1).padStart(2, '0')}</span>{photo.caption}</figcaption>
        </figure>
      )))}
    </div>
  );
}
