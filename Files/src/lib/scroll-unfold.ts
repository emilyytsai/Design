import { SETTLE } from './scroll-follow';

/**
 * The deck itself, shared by Extra (scrollUnfold below) and Experience (scroll-deal.ts), so their cards
 * stack and slide out exactly the same way. Change the look here and both follow. Only the shadow's color
 * (r, g, b) and strength (0 to 1) are set by each section, to suit its cards; this plum default is for Extra's pink ones.
 */
// centered: the deck sits in the middle of all the rows (Experience, whose rows all stay on screen while it's
// pinned) instead of where the first row goes
export function createDeck(node: HTMLElement, shadow = '80, 40, 60', strength = 0.5, centered = false) {
  // each card's tilt in the deck, so the stack reads as several cards rather than one
  const tilts = [-9, 7, -15, 5, 12];
  // how much smaller the deck is than the laid-out cards
  const deckShrink = 0.14;
  // each card starts peeling off the deck this much later than the one above it (as a share of
  // the whole unfold), so they come off one after another instead of all at once
  const stagger = 0.12;
  let cards: HTMLElement[] = [];
  // how far down the grid the middle of the deck is
  let middle = 0;
  // how far each card is from the middle of the deck (its offset to get into it)
  let offsets: { x: number; y: number }[] = [];
  // the shadow each card has now
  const shadows: string[] = [];

  const measure = () => {
    cards = Array.from(node.children) as HTMLElement[];
    // offsetLeft/Top ignore transforms, so this is the laid-out (unfolded) position
    const cx = node.clientWidth / 2;
    // the deck sits where the first row goes, so with several rows (phones) it isn't left floating far
    // below whatever is above the grid. with one row that's simply the middle
    const tallest = Math.max(...cards.map((card) => card.offsetHeight));
    middle = centered ? node.clientHeight / 2 : Math.min(node.clientHeight, tallest) / 2;
    offsets = cards.map((card) => ({
      x: cx - (card.offsetLeft + card.offsetWidth / 2),
      y: middle - (card.offsetTop + card.offsetHeight / 2)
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
        card.style.boxShadow = shadows[i] = '';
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
      // (faded in small steps, since every change makes the browser redraw the whole card)
      const alpha = Math.round(strength * stacked * 25) / 25;
      const boxShadow = alpha ? `0 14px 30px -12px rgba(${shadow}, ${alpha})` : '';
      if (boxShadow !== shadows[i]) card.style.boxShadow = shadows[i] = boxShadow;
    });
  };

  const clear = () => {
    shadows.length = 0;
    cards.forEach((card) => {
      card.style.translate = '';
      card.style.rotate = '';
      card.style.scale = '';
      card.style.boxShadow = '';
      card.style.position = '';
      card.style.zIndex = '';
    });
  };

  return { measure, place, clear, middle: () => middle };
}

// where the middle of the deck is on screen when the unfold starts and
// ends, as a fraction of the screen's height from the top. lower START = waits for more scrolling
const START = 0.85;
const END = 0.42;
// the cards follow the scroll, but never faster than this, so a quick flick still plays the whole unfold
// instead of skipping through it. ms for the full unfold at top speed. higher = slower
const FASTEST = 400;
// how softly they catch up with the scroll, in ms (the same as the other scroll effects: scroll-follow.ts)
const SMOOTH = SETTLE;

/**
 * Scroll unfold: a grid's cards start stacked on top of each other at the top of the grid, as a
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
  let shown = -1; // how unfolded the cards are now, 0 to 1 (-1 = not placed yet)
  let last = 0; // when the previous frame ran, 0 when at rest

  const update = (now = 0) => {
    frame = 0;
    const r = node.getBoundingClientRect();
    // not innerHeight: that jumps on phones as their toolbar hides
    const page = document.documentElement;
    const vh = page.clientHeight;
    const middle = r.top + deck.middle();
    // on tall screens the page ends before the deck gets up to END, so it finishes a bit before that
    const highest = middle - (page.scrollHeight - vh - window.scrollY);
    const end = Math.min(vh * (START - 0.2), Math.max(vh * END, highest + vh * 0.05));
    const target = Math.min(1, Math.max(0, (vh * START - middle) / (vh * START - end)));

    const offScreen = r.bottom < 0 || r.top > vh;
    const gap = target - shown;
    if (shown < 0 || offScreen || Math.abs(gap) < 0.002) {
      shown = target;
    } else {
      // at most 50ms, so a hiccup doesn't turn into a jump
      const time = Math.min(50, last ? now - last : 16);
      const step = gap * (1 - Math.exp(-time / SMOOTH));
      const most = time / FASTEST;
      shown += Math.min(most, Math.max(-most, step));
    }
    deck.place(shown);

    const moving = shown !== target;
    // while moving, the graphics chip slides the cards around without redrawing them
    if (moving !== last > 0) {
      for (const card of node.children) (card as HTMLElement).style.willChange = moving ? 'translate, rotate, scale' : '';
    }
    last = moving ? now : 0;
    if (moving) frame = requestAnimationFrame(update);
  };

  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(update);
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
      for (const card of node.children) (card as HTMLElement).style.willChange = '';
    }
  };
}
