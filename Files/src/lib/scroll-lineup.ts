/**
 * Scroll lineup: the project cards start as a row of slim slices below the heading, each in its project's
 * color. The section pins, and scrolling turns them into the bento grid: the slices drop to their rows, widen
 * into place as blocks of color, and then their pictures fade in. They never cross over each other. Scrolling
 * back up plays it backwards.
 *
 * Before the slices drop, their pictures light up one by one from left to right. Hovering a slice in the row
 * shows its picture too, and so does tapping it on a touch screen (.is-slice and the rules after it in app.css).
 *
 * Usage: <div use:scrollLineup>
 *          <div> heading... <div class="bento-scroller"> the cards as direct children
 *
 * The colors are sliceColors in projects-bento.svelte (--slice on the card). The pinning is plain `position: sticky`;
 * this makes the outer element tall enough to scroll through. It sets each card's `translate` and `scale`
 * properties (not `transform`), so the cards' own hover and open/close transforms still work. Once it's done,
 * all of it is cleared and the grid is its normal self (on phones, the row that swipes sideways). Skipped for
 * reduced motion.
 */

// how much scrolling it takes, as a share of the screen's height. higher = slower
const START = 0.4; // the row stays put this long after pinning, while the pictures light up
const LENGTH = 0.95; // the row turns into the grid
// how much of that happens while pinned. by then the cards on screen are done, so the page moves on while the
// ones further down finish
const PINNED = 0.9;

// the row
const GAP = 0.1; // space between the slices, as a share of a slice's width
const HEIGHT = 0.88; // the slices' height, as a share of the screen left below the heading...
const SLIMMEST = 6.5; // ...but never more than this many times their width
const ROUND = 0.2; // how round their corners are, as a share of their width

// the pictures lighting up, in ms. it plays by itself just before the section pins, and the slices wait for it
// before they drop (unless someone scrolls on past it)
const LIGHT_STEP = 130; // each slice lights up this much later than the one before it
const LIGHT_FOR = 320; // and stays lit this long
const LIGHT_FROM = -0.12; // when it starts, as a share of the screen's height: 0 = as the section pins, below 0 = before

// which part of its picture each slice shows on hover, in card order: 0 = the left end, 0.5 = the middle,
// 1 = the right end
const FOCUS = [0.28, 0.85, 0.78, 0.505, 0.5, 0.5, 0.05, 0.53, 0.145];
// SonarPath, FinLife, emiroll, HUG Atelier, NodeBud, Oddinary Farm, Country Life Cafe, Wave Rave, Out of This World Cafe

// when each move starts and ends, as a share of LENGTH. widening starts once the slices have dropped, so they
// don't run into each other
const DROP = [0, 0.27];
const WIDEN = [0.22, 0.6];
const PICTURE = [0.54, 0.75];
const PICTURE_STEP = 0.028; // each picture fades in this much later than the one before it

// the cards follow the scroll, but never faster than this (ms for all of it), so a quick flick still plays it.
// SMOOTH: how softly they catch up, in ms
const FASTEST = 900;
const SMOOTH = 80;

type Box = { x: number; y: number; w: number; h: number };

// 0 before the move starts, 1 after it ends, easing in and out in between
const during = (progress: number, [from, to]: number[], delay = 0) => {
  const t = Math.min(1, Math.max(0, (progress - from - delay) / (to - from)));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function scrollLineup(node: HTMLElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const pin = node.firstElementChild as HTMLElement | null;
  const grid = node.querySelector<HTMLElement>('.bento-scroller');
  if (!pin || !grid) return;
  const cards = Array.from(grid.children) as HTMLElement[];
  // the picture and text of each card
  const contents = cards.map((card) => card.firstElementChild as HTMLElement);
  const pictures = cards.map((card) => card.querySelector('img') as HTMLElement);

  let slices: Box[] = []; // where the slices are in the row
  let homes: Box[] = []; // where the cards are in the grid
  let corner = 24; // the cards' own corner radius
  let pinTop = 0;
  let screen = 0;
  let shown = -1; // how far along it is now, 0 to 1 (-1 = not placed yet)
  let last = 0; // when the previous frame ran, 0 when at rest
  let frame = 0;
  let lights: 'ready' | 'on' | 'done' = 'ready';
  let timers: ReturnType<typeof setTimeout>[] = [];
  let playing = false; // true until every card is done
  let swiped = 0; // phones: how far the row was swiped when the cards started lining up again

  // the swipe row cuts off whatever leaves it, so it's opened up while this plays
  const setPlaying = (on: boolean) => {
    if (on === playing) return;
    playing = on;
    if (on) swiped = grid.scrollLeft;
    grid.style.overflow = on ? 'visible' : '';
    if (!on) grid.scrollLeft = swiped;
    for (const card of cards) card.style.backgroundColor = on ? 'var(--slice)' : '';
  };

  const place = (progress: number) => {
    setPlaying(progress < 1);
    const dropped = during(progress, DROP);
    const widened = during(progress, WIDEN);
    const inRow = progress < WIDEN[0];
    cards.forEach((card, i) => {
      const { style } = card;
      const picture = during(progress, PICTURE, i * PICTURE_STEP);
      card.classList.toggle('is-slice', picture <= 0); // a plain block of color
      card.classList.toggle('is-row', inRow); // can show its picture
      if (!inRow) card.classList.remove('is-tapped');
      contents[i].style.opacity = picture > 0 && picture < 1 ? String(picture) : '';
      style.pointerEvents = inRow || picture >= 1 ? '' : 'none';
      if (widened >= 1) {
        style.translate = playing && swiped ? `${-swiped}px` : '';
        style.scale = style.borderRadius = '';
        pictures[i].style.scale = pictures[i].style.translate = '';
        return;
      }
      const slice = slices[i];
      const home = homes[i];
      const x = mix(slice.x, home.x - swiped, widened);
      const y = mix(slice.y, home.y, dropped);
      const scaleX = mix(slice.w, home.w, widened) / home.w;
      const scaleY = mix(slice.h, home.h, dropped) / home.h;
      style.translate = `${x + (home.w * scaleX) / 2 - home.x - home.w / 2}px ${y + (home.h * scaleY) / 2 - home.y - home.h / 2}px`;
      style.scale = `${scaleX} ${scaleY}`;
      // undo the stretching for the corners, so they stay round
      const round = mix(slice.w * ROUND, corner, widened);
      style.borderRadius = `${round / scaleX}px / ${round / scaleY}px`;
      // same for the picture: it fills the slice without being squashed
      const fill = Math.max(scaleX, scaleY);
      const fillX = fill / scaleX;
      const most = ((fillX - 1) * home.w) / 2;
      const shift = Math.min(most, Math.max(-most, (0.5 - (FOCUS[i] ?? 0.5)) * home.w * fillX));
      pictures[i].style.scale = `${fillX} ${fill / scaleY}`;
      pictures[i].style.translate = `${shift}px 0`;
    });
  };

  const stopLights = (state: 'ready' | 'done') => {
    timers.forEach(clearTimeout);
    timers = [];
    for (const card of cards) card.classList.remove('is-lit');
    lights = state;
  };

  const playLights = () => {
    lights = 'on';
    const order = cards.map((_, i) => i).sort((a, b) => slices[a].x - slices[b].x);
    order.forEach((index, i) => {
      const { classList } = cards[index];
      timers.push(setTimeout(() => classList.add('is-lit'), i * LIGHT_STEP));
      timers.push(setTimeout(() => classList.remove('is-lit'), i * LIGHT_STEP + LIGHT_FOR));
    });
    // a moment for the last one to fade, then the slices can drop
    timers.push(
      setTimeout(() => {
        stopLights('done');
        onScroll();
      }, (cards.length - 1) * LIGHT_STEP + LIGHT_FOR + 200)
    );
  };

  const getTarget = () => {
    const scrolled = (pinTop - node.getBoundingClientRect().top) / screen; // since it pinned
    const target = Math.min(1, Math.max(0, (scrolled - START) / LENGTH));
    // ready to play again once the section has been scrolled back down off its spot
    if (scrolled < -0.3 && lights !== 'ready') stopLights('ready');
    if (target > 0.5 && lights !== 'done') stopLights('done');
    if (scrolled >= LIGHT_FROM && lights === 'ready') playLights();
    return lights === 'done' ? target : 0;
  };

  const update = (now = 0) => {
    frame = 0;
    const target = getTarget();
    const r = node.getBoundingClientRect();
    const gap = target - shown;
    if (shown < 0 || r.bottom < 0 || r.top > screen || Math.abs(gap) < 0.001) {
      shown = target;
    } else {
      // at most 50ms, so a hiccup doesn't turn into a jump
      const time = Math.min(50, last ? now - last : 16);
      const most = time / FASTEST;
      shown += Math.min(most, Math.max(-most, gap * (1 - Math.exp(-time / SMOOTH))));
    }
    place(shown);

    const moving = shown !== target;
    // while moving, the graphics chip moves the cards around without redrawing them
    if (moving !== last > 0) {
      for (const card of cards) card.style.willChange = moving ? 'translate, scale' : '';
    }
    last = moving ? now : 0;
    if (moving) frame = requestAnimationFrame(update);
  };
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  const measure = () => {
    // not innerHeight: that jumps on phones as their toolbar hides
    screen = document.documentElement.clientHeight;
    const height = pin.offsetHeight;
    const gridTop = grid.offsetTop;

    // centered if it all fits. if not, the heading sits near the top, or a bit above it on short screens,
    // so there's always a good part of the screen left for the cards
    pinTop = height + 48 <= screen ? (screen - height) / 2 : Math.min(40, screen * 0.04);
    pinTop = Math.round(Math.min(pinTop, screen - gridTop - Math.min(screen * 0.55, 380)));
    pin.style.position = 'sticky';
    pin.style.top = `${pinTop}px`;
    node.style.height = `${Math.round(height + screen * (START + LENGTH * PINNED))}px`;

    // offsetLeft/Top ignore transforms, so these are the cards' places in the grid
    homes = cards.map((card) => ({
      x: card.offsetLeft,
      y: card.offsetTop,
      w: card.offsetWidth,
      h: card.offsetHeight
    }));

    // the row is as wide as the grid, right below the heading
    const css = getComputedStyle(grid);
    const padLeft = parseFloat(css.paddingLeft);
    const padTop = parseFloat(css.paddingTop);
    const width = grid.clientWidth - padLeft - parseFloat(css.paddingRight);
    const w = width / (cards.length + GAP * (cards.length - 1));
    const h = Math.min((screen - pinTop - gridTop - padTop) * HEIGHT, w * SLIMMEST);
    // slices that end up in the same grid row stand together, so they drop as a group. on phones the cards fill
    // two rows column by column, and in plain card order every other slice would drop, in a zigzag
    const order = cards.map((_, i) => i).sort((a, b) => homes[a].y - homes[b].y || homes[a].x - homes[b].x);
    slices = cards.map((_, i) => ({ x: padLeft + w * order.indexOf(i) * (1 + GAP), y: padTop, w, h }));
    onScroll();
  };

  // tabbing to a card that isn't done yet skips to the finished grid
  const onFocus = (event: FocusEvent) => {
    if (shown >= 1 || !(event.target as Element).matches(':focus-visible')) return;
    const done = screen * (START + LENGTH) + 1;
    window.scrollBy({ top: node.getBoundingClientRect().top - pinTop + done, behavior: 'instant' });
  };

  // only finished cards can be opened. until then, a tap on a touch screen does what hovering does with a mouse:
  // it shows the slice's picture, until that slice is tapped again or the tap lands somewhere else
  const hovers = window.matchMedia('(hover: hover) and (pointer: fine)');
  const onClick = (event: MouseEvent) => {
    const slice = (event.target as Element).closest?.('.is-slice');
    for (const card of cards) {
      card.classList.toggle('is-tapped', card === slice && !hovers.matches && !card.classList.contains('is-tapped'));
    }
    if (slice && grid.contains(slice)) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  corner = parseFloat(getComputedStyle(cards[0]).borderTopLeftRadius) || 0;
  measure();
  // already scrolled past the row when the page loads: no need to light it up
  if (pinTop - node.getBoundingClientRect().top > screen * START) lights = 'done';
  shown = getTarget();
  place(shown);
  // runs when the width changes, and when the web fonts change how tall the heading is
  const resizeObserver = new ResizeObserver(measure);
  resizeObserver.observe(pin);
  grid.addEventListener('focusin', onFocus);
  window.addEventListener('click', onClick, true);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', measure);

  return {
    destroy() {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      grid.removeEventListener('focusin', onFocus);
      window.removeEventListener('click', onClick, true);
      timers.forEach(clearTimeout);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
    }
  };
}
