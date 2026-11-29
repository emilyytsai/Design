/**
 * Scroll pulse-in: the element fades in from a little smaller, overshoots a touch and settles, the
 * same entrance as the hero, played when it scrolls into view. It replays if the element leaves the
 * screen entirely and comes back.
 *
 * Usage: <div use:pulseIn> or <div use:pulseIn={{ delay: 80, soft: true }}>
 *   delay: ms to wait after it comes into view (for staggering a row of cards)
 *   soft:  a gentler pulse for big things like full-width panels, where a large overshoot is jumpy
 *
 * It animates the `scale` property and opacity (not `transform`), so it doesn't fight an element's
 * own hover transforms, and the animation only fills backwards, so once it ends the element's own
 * styles are back in charge. Skipped for reduced motion. styles: .pulse-in in app.css
 */
type PulseOptions = { delay?: number; soft?: boolean };

export function pulseIn(node: HTMLElement, options: PulseOptions = {}) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const apply = ({ delay = 0, soft = false }: PulseOptions) => {
    node.style.setProperty('--pulse-delay', `${delay}ms`);
    node.classList.toggle('pulse-in-soft', soft);
  };
  apply(options);
  node.classList.add('pulse-in');

  const observer = new IntersectionObserver(
    ([entry]) => {
      // play once a bit of it is on screen; reset only once it's fully off screen, so it doesn't
      // flicker at the edge
      if (entry.intersectionRatio >= 0.12) node.classList.add('is-pulsed');
      else if (!entry.isIntersecting) node.classList.remove('is-pulsed');
    },
    { threshold: [0, 0.12] }
  );
  observer.observe(node);

  return {
    update: apply,
    destroy() {
      observer.disconnect();
      node.classList.remove('pulse-in', 'pulse-in-soft', 'is-pulsed');
      node.style.removeProperty('--pulse-delay');
    }
  };
}

/**
 * Scroll wave-in for the gallery: when the photo area scrolls into view, its columns rise in one
 * after another from left to right, each lifting past its spot, dipping back and settling, so a wave rolls across the photos. Each column's place in the row comes from its own
 * --c (set in gallery.svelte). Replays if the gallery leaves the screen entirely and comes back.
 * Skipped for reduced motion. styles: .wave-in in app.css
 */
export function waveIn(node: HTMLElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  node.classList.add('wave-in');

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.intersectionRatio >= 0.12) node.classList.add('is-waved');
      else if (!entry.isIntersecting) node.classList.remove('is-waved');
    },
    { threshold: [0, 0.12] }
  );
  observer.observe(node);

  return {
    destroy() {
      observer.disconnect();
      node.classList.remove('wave-in', 'is-waved');
    }
  };
}
