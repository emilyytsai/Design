/**
 * Scroll odometer: when a row of games scrolls into view, its screenshots spin once like the wheels of an odometer,
 * one after another, past every other game's screenshot and back to their own. The games fade in as they
 * start. Once started, a spin always finishes. It plays again each time the row has been off screen.
 *
 * Usage: <div class="grid ..." use:scrollOdometer> with the game cards as its direct children
 */
const DURATION = 1500; // ms for one full spin. lower = faster
const STAGGER = 220; // ms between one starting and the next
const FADE = 600; // ms for a game to fade in as its spin starts
const EASING = 'cubic-bezier(0.4, 0.05, 0.15, 1)'; // gets going quickly, slows down as it lands
// the games each wheel goes past, by their place in the grid. each wheel has its own order, picked so that with the timing
// above, neighbors rarely show the same game at once
const ORDERS = [
  [3, 2, 1],
  [0, 3, 2],
  [0, 1, 3],
  [2, 0, 1]
];
const EDGE = '0px 0px -8% 0px'; // how far above the bottom of the screen a screenshot has to be to start

export function scrollOdometer(node: HTMLElement) {
  const items = Array.from(node.children) as HTMLElement[];
  const shots = Array.from(node.querySelectorAll<HTMLElement>('.project-shot'));
  const sources = shots.map((shot) => shot.querySelector('img')!);

  // each wheel, top to bottom: a copy of its own screenshot, the other games', then its own. the copies only show
  // during a spin
  const wheels = shots.map((shot, i) => {
    const copies = [i, ...ORDERS[i % ORDERS.length]].filter((g) => sources[g]).map((g) => {
      const img = sources[g].cloneNode() as HTMLImageElement;
      img.className = 'odometer-shot';
      img.setAttribute('aria-hidden', 'true');
      shot.append(img);
      return img;
    });
    return { item: items[i], images: [...copies, sources[i]], ready: true, hidden: false };
  });

  const spin = async (wheel: (typeof wheels)[number], delay: number) => {
    wheel.ready = false;
    // no blank frames going past. one that fails to load doesn't hold up the rest
    // for long either
    const loaded = Promise.allSettled(wheel.images.map((img) => img.decode()));
    await Promise.race([loaded, new Promise((done) => setTimeout(done, 800))]);
    if (wheel.ready) return; // it has left the screen again
    if (wheel.hidden) {
      wheel.hidden = false;
      wheel.item.style.opacity = '';
      wheel.item.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE, delay, easing: 'ease-out', fill: 'backwards' });
    }
    const last = wheel.images.length - 1;
    wheel.images.forEach((img, k) =>
      img.animate(
        [
          { translate: `0 ${k * 100}%`, visibility: 'visible' },
          { translate: `0 ${(k - last) * 100}%`, visibility: 'visible' }
        ],
        { duration: DURATION, delay, easing: EASING }
      )
    );
  };

  // hidden images don't load until they're seen, so load them a bit before
  const loader = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      for (const { images } of wheels) for (const img of images) img.loading = 'eager';
      loader.disconnect();
    },
    { rootMargin: '150% 0px' }
  );
  loader.observe(node);

  const inView = new IntersectionObserver(
    (entries) => {
      let started = 0;
      for (const entry of entries) {
        const wheel = wheels[shots.indexOf(entry.target as HTMLElement)];
        if (!entry.isIntersecting) {
          wheel.ready = true;
          // hidden while it's below the screen. past the top it stays, since its text may still be showing
          if (entry.boundingClientRect.top >= entry.rootBounds!.bottom) {
            wheel.hidden = true;
            wheel.item.style.opacity = '0';
          }
        } else if (wheel.ready && entry.intersectionRatio > 0.4) spin(wheel, STAGGER * started++);
      }
    },
    { rootMargin: EDGE, threshold: [0, 0.45] }
  );
  shots.forEach((shot) => inView.observe(shot));

  return {
    destroy() {
      loader.disconnect();
      inView.disconnect();
      for (const { item, images } of wheels) {
        item.style.opacity = '';
        images.forEach((img) => img.getAnimations().forEach((a) => a.cancel()));
        images.slice(0, -1).forEach((img) => img.remove());
      }
    }
  };
}
