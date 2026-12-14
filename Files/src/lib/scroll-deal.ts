/**
 * Scroll deal: a row of cards starts as a tilted deck (like the cards in Extra, first card on top). The
 * section pins, and as you scroll the cards slide out sideways into their row, one after another. When
 * the row is wider than the screen (phones), it then keeps sliding left until the last card is in view.
 * There you can also swipe sideways through the cards: a swipe moves the page's own scroll position, so
 * swiping and scrolling always agree, and it settles on a card when you let go.
 * Scrolling back up gathers the deck again. The deck's look (tilts, shadows, movement) is shared with
 * Extra: see createDeck in scroll-unfold.ts.
 *
 * Usage: <div class="deal" use:scrollDeal>
 *          <div class="deal-pin"> heading... <ol class="deal-row"> <li class="deal-card"> ...
 *
 * The pinning is plain `position: sticky`; this makes .deal tall enough to scroll through and places the
 * cards. If the pinned part doesn't fit on the screen (a phone on its side), or without JavaScript, the
 * cards are a row to swipe through instead. styles: .deal in app.css
 */
import { createDeck } from './scroll-unfold';

// how much scrolling each part takes, as a share of the screen's height. higher = slower
const START = 0.06; // the deck waits this long after pinning
const DEAL = 0.9; // the cards slide out into their row
const HOLD = 0.16; // the finished row stays put before the page moves on
// on phones the row starts sliding left when the deal is this far along
const SLIDE_FROM = 0.55;
// swiping: how long a card takes to settle into place after letting go, in ms
const SETTLE = 380;

// the deck's shadow: a light periwinkle, to suit the lavender cards
const SHADOW = '110, 122, 205'; // r, g, b
const SHADOW_STRENGTH = 0.3; // 0 = none, 1 = solid

export function scrollDeal(node: HTMLElement) {
  const pin = node.querySelector<HTMLElement>('.deal-pin');
  const row = node.querySelector<HTMLElement>('.deal-row');
  if (!pin || !row) return;
  const cards = Array.from(row.querySelectorAll<HTMLElement>('.deal-card'));

  const deck = createDeck(row, SHADOW, SHADOW_STRENGTH);
  let frame = 0;
  let dealt = false;
  let pinTop = 0;
  let deal = 0; // px of scrolling
  let slide = 0; // px the row is wider than its space
  let stops: number[] = []; // where a swipe can settle, in px of scrolling: the deck, then each card

  // px scrolled since the deck started opening
  const getScrolled = () =>
    pinTop - node.getBoundingClientRect().top - document.documentElement.clientHeight * START;

  const update = () => {
    frame = 0;
    if (!dealt) return;
    const scrolled = getScrolled();
    const progress = Math.min(1, Math.max(0, scrolled / deal));
    const slid = Math.min(slide, Math.max(0, scrolled - deal * SLIDE_FROM));
    deck.place(progress, slid);
  };
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  const clear = () => {
    node.style.height = '';
    pin.style.top = '';
    deck.clear();
  };

  const measure = () => {
    // not innerHeight: that jumps on phones as their toolbar hides
    const vh = document.documentElement.clientHeight;
    const fits = pin.offsetHeight + 24 <= vh;
    if (!fits) {
      if (dealt) clear();
      dealt = false;
      node.classList.remove('is-dealt');
      return;
    }
    dealt = true;
    node.classList.add('is-dealt');
    row.scrollLeft = 0;

    deck.measure();
    const last = cards[cards.length - 1];
    slide = Math.max(0, last.offsetLeft + last.offsetWidth - row.clientWidth);
    deal = vh * DEAL;
    const scrolling = Math.max(deal, slide ? deal * SLIDE_FROM + slide : 0);
    const first = cards[0].offsetLeft;
    stops = [0, ...cards.map((card) => deal * SLIDE_FROM + Math.min(slide, card.offsetLeft - first))];
    stops[stops.length - 1] = scrolling;

    pinTop = Math.round((vh - pin.offsetHeight) / 2);
    pin.style.top = `${pinTop}px`;
    node.style.height = `${Math.round(pin.offsetHeight + scrolling + vh * (START + HOLD))}px`;
    update();
  };

  // --- swiping sideways (touch screens, when the row is wider than the screen) ---
  let swipe: { id: number; x: number; y: number; from: number; lastX: number; lastT: number; speed: number; on: boolean } | null = null;
  let settling = 0;
  let swiped = false; // the last touch was a swipe, not a tap

  // 'instant' because the page has smooth scrolling on
  const scrollToStep = (to: number) => window.scrollBy({ top: to - getScrolled(), behavior: 'instant' });

  const stopSettling = () => {
    cancelAnimationFrame(settling);
    settling = 0;
  };

  const settle = (to: number) => {
    const from = getScrolled();
    const began = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - began) / SETTLE));
      scrollToStep(from + (to - from) * (1 - Math.pow(1 - t, 3)));
      settling = t < 1 ? requestAnimationFrame(step) : 0;
    };
    settling = requestAnimationFrame(step);
  };

  const onPointerDown = (event: PointerEvent) => {
    if (!event.isPrimary) {
      swipe = null; // a second finger: pinching, not swiping
      return;
    }
    swiped = false;
    if (!dealt || !slide || event.pointerType === 'mouse') return;
    const { pointerId: id, clientX: x, clientY: y, timeStamp: lastT } = event;
    swipe = { id, x, y, from: getScrolled(), lastX: x, lastT, speed: 0, on: false };
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!swipe || event.pointerId !== swipe.id) return;
    const { clientX: x, clientY: y, timeStamp: now } = event;
    if (!swipe.on) {
      const across = Math.abs(x - swipe.x);
      if (across < 8 || across < Math.abs(y - swipe.y)) return;
      // start from here, so the row doesn't jump by the few px it took to tell it's a swipe
      swipe.on = swiped = true;
      swipe.x = x;
      swipe.from = getScrolled();
    }
    if (now > swipe.lastT) swipe.speed = swipe.speed * 0.4 + ((swipe.lastX - x) / (now - swipe.lastT)) * 0.6;
    swipe.lastX = x;
    swipe.lastT = now;
    // swiping stops at the deck and at the last card, so it never scrolls the page out of the section
    const lowest = Math.min(0, swipe.from);
    const highest = Math.max(stops[stops.length - 1], swipe.from);
    scrollToStep(Math.min(highest, Math.max(lowest, swipe.from + swipe.x - x)));
  };

  const onPointerUp = (event: PointerEvent) => {
    if (!swipe || event.pointerId !== swipe.id) return;
    const { on, speed, lastT } = swipe;
    swipe = null;
    if (!on) return;
    const at = getScrolled();
    const end = stops[stops.length - 1];
    if (at > end) return;
    // a flick goes on to the next card that way; a slow drag settles on the nearest one
    const flick = event.timeStamp - lastT < 80 ? speed : 0;
    let to = stops.reduce((best, stop) => (Math.abs(stop - at) < Math.abs(best - at) ? stop : best));
    if (flick > 0.25) to = stops.find((stop) => stop > at + 4) ?? end;
    else if (flick < -0.25) to = [...stops].reverse().find((stop) => stop < at - 4) ?? 0;
    settle(to);
  };

  // the browser took over for an up/down scroll
  const onPointerCancel = () => (swipe = null);

  // touch screens: tapping a card spins its star once, like hovering it does with a mouse (app.css)
  const onTap = (event: MouseEvent) => {
    if (swiped || window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const star = (event.target as Element).closest('.deal-card')?.querySelector('.deal-star');
    if (!star || star.getAnimations().some((a) => a.id === 'tap-spin')) return;
    const tilt = parseFloat(getComputedStyle(star).rotate) || 0;
    star.animate(
      { rotate: [`${tilt}deg`, `${tilt + 360}deg`] },
      { id: 'tap-spin', duration: 900, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' }
    );
  };

  measure();
  // runs when the width changes, and when the web fonts change how tall the cards are
  const resizeObserver = new ResizeObserver(measure);
  resizeObserver.observe(pin);
  row.addEventListener('click', onTap);
  pin.addEventListener('pointerdown', onPointerDown);
  pin.addEventListener('pointermove', onPointerMove);
  pin.addEventListener('pointerup', onPointerUp);
  pin.addEventListener('pointercancel', onPointerCancel);
  // any new touch or wheel takes over from a card that's still settling
  window.addEventListener('pointerdown', stopSettling, { passive: true });
  window.addEventListener('wheel', stopSettling, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', measure);

  return {
    destroy() {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      stopSettling();
      row.removeEventListener('click', onTap);
      pin.removeEventListener('pointerdown', onPointerDown);
      pin.removeEventListener('pointermove', onPointerMove);
      pin.removeEventListener('pointerup', onPointerUp);
      pin.removeEventListener('pointercancel', onPointerCancel);
      window.removeEventListener('pointerdown', stopSettling);
      window.removeEventListener('wheel', stopSettling);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
    }
  };
}
