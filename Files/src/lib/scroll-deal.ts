/**
 * Scroll deal: a row of cards starts as a tilted deck (like the cards in Extra, first card on top). The
 * section pins, and as you scroll the cards slide out sideways into their row, one after another. When
 * the row is wider than the screen (phones), it then keeps sliding left until the last card is in view.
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

  const update = () => {
    frame = 0;
    if (!dealt) return;
    const start = document.documentElement.clientHeight * START;
    const scrolled = pinTop - node.getBoundingClientRect().top - start;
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

    pinTop = Math.round((vh - pin.offsetHeight) / 2);
    pin.style.top = `${pinTop}px`;
    node.style.height = `${Math.round(pin.offsetHeight + scrolling + vh * (START + HOLD))}px`;
    update();
  };

  // touch screens: tapping a card spins its star once, like hovering it does with a mouse (app.css)
  const onTap = (event: MouseEvent) => {
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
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
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', measure);

  return {
    destroy() {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      row.removeEventListener('click', onTap);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
    }
  };
}
