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

/**
 * Roll-in for the contact icons: put it on the row that holds them. When the row comes into view,
 * the icons roll in from outside the panel's edges (the left half from the left,
 * the right half from the right; the panel clips them until they're inside), turning by the
 * distance they travel, overshooting a little bit and settling into their normal row. They arrive one
 * after another, outermost first. Replays if the row leaves the screen entirely and comes back.
 *
 * Each icon's start distance and turn are measured here and handed to CSS as custom properties;
 * the animation uses the translate/rotate properties, so it stacks with the icons' own hover
 * transform. Skipped for reduced motion. styles: .roll-in in app.css
 */
export function gatherIn(node: HTMLElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const items = Array.from(node.children) as HTMLElement[];
  const deg = 180 / Math.PI;

  // works out where each icon starts (just past the panel's edge on its side) and how far it turns
  const measure = () => {
    const area = (node.closest('.dark-panel') ?? node.parentElement ?? node).getBoundingClientRect();
    // read where the icons sit in their row, not where they're waiting: an inline style briefly
    // overrides the waiting offset while measuring
    items.forEach((el) => {
      el.style.translate = '0px 0px';
      el.style.rotate = '0deg';
    });
    const rects = items.map((el) => el.getBoundingClientRect());
    items.forEach((el) => {
      el.style.translate = '';
      el.style.rotate = '';
    });

    // group into wrapped lines (one on desktop, two on phones); each line rolls in from its own edges
    const lines: number[][] = [];
    rects.forEach((r, i) => {
      const line = lines.find((l) => Math.abs(rects[l[0]].top - r.top) < r.height / 2);
      if (line) line.push(i);
      else lines.push([i]);
    });

    for (const line of lines) {
      const n = line.length;
      const half = Math.ceil(n / 2);
      line.forEach((i, k) => {
        const r = rects[i];
        const radius = r.width / 2;
        const fromLeft = k < half;
        const startCentre = fromLeft ? area.left - radius - 12 : area.right + radius + 12;
        const from = startCentre - (r.left + radius);
        const over = fromLeft ? 7 : -7; // a little past its spot before settling back
        const el = items[i];
        el.style.setProperty('--roll-from', `${from}px`);
        el.style.setProperty('--roll-turn', `${(from / radius) * deg}deg`);
        el.style.setProperty('--roll-over', `${over}px`);
        el.style.setProperty('--roll-over-turn', `${(over / radius) * deg}deg`);
        // outermost icons arrive first, the ones nearest the middle last
        const order = fromLeft ? k : n - 1 - k;
        el.style.setProperty('--roll-delay', `${order * 120}ms`);
      });
    }
  };

  measure();
  node.classList.add('roll-in');

  // roll once the row is well onto the screen (above the bottom fifth, so the section has mostly
  // faded in), measuring right then so the distances match the settled layout; reset once it's
  // fully off screen so it rolls again next time
  // the contact section fades in on its own (.fade-in, made .visible by +page.svelte), so if it
  // hasn't yet, wait for it to start fading in before rolling, or the roll plays unseen
  const section = node.closest<HTMLElement>('.fade-in');
  let waitForFade: MutationObserver | undefined;
  let startTimer: ReturnType<typeof setTimeout>;
  const roll = () => {
    measure();
    node.classList.add('is-rolled');
  };
  const start = () => {
    if (!section || section.classList.contains('visible')) return roll();
    waitForFade?.disconnect();
    waitForFade = new MutationObserver(() => {
      if (!section.classList.contains('visible')) return;
      waitForFade?.disconnect();
      startTimer = setTimeout(roll, 250);
    });
    waitForFade.observe(section, { attributes: true, attributeFilter: ['class'] });
  };

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting && !node.classList.contains('is-rolled')) start();
    },
    { rootMargin: '0px 0px -20% 0px', threshold: 0.6 }
  );
  const resetter = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) {
      waitForFade?.disconnect();
      clearTimeout(startTimer);
      node.classList.remove('is-rolled');
      measure();
    }
  });
  observer.observe(node);
  resetter.observe(node);

  const onResize = () => {
    if (!node.classList.contains('is-rolled')) measure();
  };
  window.addEventListener('resize', onResize);

  return {
    destroy() {
      observer.disconnect();
      resetter.disconnect();
      waitForFade?.disconnect();
      clearTimeout(startTimer);
      window.removeEventListener('resize', onResize);
      node.classList.remove('roll-in', 'is-rolled');
      for (const el of items) {
        for (const v of ['--roll-from', '--roll-turn', '--roll-over', '--roll-over-turn', '--roll-delay']) el.style.removeProperty(v);
      }
    }
  };
}
