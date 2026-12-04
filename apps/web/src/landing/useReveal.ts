import { useEffect, useRef } from 'react';

/** Fade + 48px rise on first scroll into view, matching the design source's
 * `reveal` ref exactly (same duration/easing/threshold). No-ops entirely
 * under prefers-reduced-motion. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          el.animate(
            [
              { opacity: 0, transform: 'translateY(48px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 900, easing: 'cubic-bezier(.2,.7,.2,1)' },
          );
          io.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return ref;
}
