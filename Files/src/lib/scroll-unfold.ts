/**
 * Scroll unfold: a grid's cards start stacked on top of each other in the middle of the grid, as a
 * slightly fanned deck, and slide out to their own spots as the grid scrolls up the screen.
 * Scrolling back down folds them into the deck again.
 *
 * Usage: <div class="grid ..." use:scrollUnfold> with the cards as its direct children
 *
 * It sets each card's `translate`, `rotate` and `scale` properties (not `transform`), so the cards'
 * own hover transforms still work on top, plus a soft shadow that only shows while stacked. The
 * first card sits on top of the deck. Skipped for reduced motion.
 */
export function scrollUnfold(node: HTMLElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // each card's tilt in the deck, so the stack reads as several cards rather than one
  const tilts = [-9, 7, -15, 5];
  // how much smaller the deck is than the laid-out cards
  const deckShrink = 0.14;
  // each card starts peeling off the deck this much later than the one above it (as a share of
  // the whole unfold), so they come off one after another instead of all at once
  const stagger = 0.12;
  let cards: HTMLElement[] = [];
  // how far each card is from the middle of the grid (its offset to get into the deck)
  let offsets: { x: number; y: number }[] = [];
  let frame = 0;

  const measure = () => {
    cards = Array.from(node.children) as HTMLElement[];
    // offsetLeft/Top ignore transforms, so this is the laid-out (unfolded) position
    const cx = node.clientWidth / 2;
    const cy = node.clientHeight / 2;
    offsets = cards.map((card) => ({
      x: cx - (card.offsetLeft + card.offsetWidth / 2),
      y: cy - (card.offsetTop + card.offsetHeight / 2)
    }));
    cards.forEach((card, i) => {
      card.style.position = 'relative';
      card.style.zIndex = String(cards.length - i);
    });
  };

  const update = () => {
    const r = node.getBoundingClientRect();
    const vh = window.innerHeight;
    // 0 while the grid's top is near the bottom of the screen, 1 once it's about a third of the way
    // up, so the unfold plays out over a good stretch of scrolling
    const raw = Math.min(1, Math.max(0, (vh * 0.9 - r.top) / (vh * 0.6)));
    const span = 1 - stagger * (cards.length - 1);
    cards.forEach((card, i) => {
      // this card's own progress: the top card peels off first, the bottom one last
      const t = Math.min(1, Math.max(0, (raw - i * stagger) / span));
      if (t >= 1) {
        card.style.translate = '';
        card.style.rotate = '';
        card.style.scale = '';
        card.style.boxShadow = '';
        return;
      }
      // ease out with a small overshoot: each card flicks a touch past its spot, then settles back
      const c = 1.4;
      const p = 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
      const fold = 1 - p; // 1 = in the deck, 0 = in place (dips just below 0 on the overshoot)
      const stacked = Math.max(0, fold);
      const { x, y } = offsets[i];
      card.style.translate = `${x * fold}px ${y * fold}px`;
      card.style.rotate = `${tilts[i % tilts.length] * fold}deg`;
      card.style.scale = String(1 - deckShrink * stacked);
      // a soft shadow only while stacked, so the flat cards read as separate layers in the deck
      card.style.boxShadow = `0 14px 30px -12px rgba(80, 40, 60, ${(0.5 * stacked).toFixed(3)})`;
    });
  };

  const onScroll = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  };

  const onResize = () => {
    measure();
    onScroll();
  };

  // re-measure whenever the grid changes size (window resizes, fonts loading in, breakpoints)
  const resizeObserver = new ResizeObserver(onResize);
  resizeObserver.observe(node);

  measure();
  update();
  window.addEventListener('scroll', onScroll, { passive: true });

  return {
    destroy() {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      resizeObserver.disconnect();
      cards.forEach((card) => {
        card.style.translate = '';
        card.style.rotate = '';
        card.style.scale = '';
        card.style.boxShadow = '';
        card.style.position = '';
        card.style.zIndex = '';
      });
    }
  };
}
