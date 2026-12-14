/**
 * The deck itself, shared by Extra (scrollUnfold below) and Experience (scroll-deal.ts), so their cards
 * stack and slide out exactly the same way. Change the look here and both follow. Only the shadow's color
 * (r, g, b) and strength (0 to 1) are set by each section, to suit its cards; this plum default is for Extra's pink ones.
 */
export function createDeck(node: HTMLElement, shadow = '80, 40, 60', strength = 0.5) {
  // each card's tilt in the deck, so the stack reads as several cards rather than one
  const tilts = [-9, 7, -15, 5, 12];
  // how much smaller the deck is than the laid-out cards
  const deckShrink = 0.14;
  // each card starts peeling off the deck this much later than the one above it (as a share of
  // the whole unfold), so they come off one after another instead of all at once
  const stagger = 0.12;
  let cards: HTMLElement[] = [];
  // how far each card is from the middle of the grid (its offset to get into the deck)
  let offsets: { x: number; y: number }[] = [];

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

  // raw: how unfolded the deck is, 0 to 1. slid: px to shift the laid-out cards left (Experience on phones)
  const place = (raw: number, slid = 0) => {
    const span = 1 - stagger * (cards.length - 1);
    cards.forEach((card, i) => {
      // this card's own progress: the top card peels off first, the bottom one last
      const t = Math.min(1, Math.max(0, (raw - i * stagger) / span));
      if (t >= 1) {
        card.style.translate = slid ? `${-Math.round(slid)}px` : '';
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
      card.style.translate = `${x * fold - slid * (1 - stacked)}px ${y * fold}px`;
      card.style.rotate = `${tilts[i % tilts.length] * fold}deg`;
      card.style.scale = String(1 - deckShrink * stacked);
      // a soft shadow only while stacked, so the flat cards read as separate layers in the deck
      card.style.boxShadow = `0 14px 30px -12px rgba(${shadow}, ${(strength * stacked).toFixed(3)})`;
    });
  };

  const clear = () => {
    cards.forEach((card) => {
      card.style.translate = '';
      card.style.rotate = '';
      card.style.scale = '';
      card.style.boxShadow = '';
      card.style.position = '';
      card.style.zIndex = '';
    });
  };

  return { measure, place, clear };
}

// where the middle of the grid (which is where the deck sits) is on screen when the unfold starts and
// ends, as a fraction of the screen's height from the top. lower START = waits for more scrolling
const START = 0.90;
const END = 0.42;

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

  const deck = createDeck(node);
  let frame = 0;

  const update = () => {
    const r = node.getBoundingClientRect();
    // not innerHeight: that jumps on phones as their toolbar hides
    const page = document.documentElement;
    const vh = page.clientHeight;
    const middle = r.top + r.height / 2;
    // on tall screens the page ends before the grid gets up to END, so it finishes a bit before that
    const highest = middle - (page.scrollHeight - vh - window.scrollY);
    const end = Math.min(vh * (START - 0.2), Math.max(vh * END, highest + vh * 0.05));
    const raw = Math.min(1, Math.max(0, (vh * START - middle) / (vh * START - end)));
    deck.place(raw);
  };

  const onScroll = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  };

  const onResize = () => {
    deck.measure();
    onScroll();
  };

  // re-measure whenever the grid changes size (window resizes, fonts loading in, breakpoints)
  const resizeObserver = new ResizeObserver(onResize);
  resizeObserver.observe(node);

  deck.measure();
  update();
  window.addEventListener('scroll', onScroll, { passive: true });

  return {
    destroy() {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      resizeObserver.disconnect();
      deck.clear();
    }
  };
}
