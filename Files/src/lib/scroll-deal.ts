/**
 * Scroll deal: a row of cards starts as a tilted deck (like the cards in Extra, first card on top). The
 * section pins, and as you scroll the cards slide out sideways into their row, one after another. When
 * the row is wider than the window, it then keeps sliding left until the last card is in view.
 * Scrolling back up gathers the deck again. The deck's look (tilts, shadows, movement) is shared with
 * Extra: see createDeck in scroll-unfold.ts.
 *
 * On touch screens that can't fit the whole row, nothing pins: the deck slides out by itself, once, when it
 * comes into view, and the row is a normal one to swipe through, which the browser keeps smooth (.is-swipe).
 *
 * Usage: <div class="deal" use:scrollDeal>
 *          <div class="deal-pin"> heading... <ol class="deal-row"> <li class="deal-card"> ...
 *
 * The pinning is plain `position: sticky`; this makes .deal tall enough to scroll through and places the
 * cards. If the pinned part doesn't fit on the screen, or without JavaScript, the cards are a plain row to
 * swipe through instead. styles: .deal in app.css
 */
import { isTouch } from './touch';
import { createDeck } from './scroll-unfold';
import { follow } from './scroll-follow';

// how much scrolling each part takes, as a share of the screen's height. higher = slower
const START = 0.06; // the deck waits this long after pinning
const DEAL = 0.9; // the cards slide out into their row
const HOLD = 0.16; // the finished row stays put before the page moves on
// a row wider than the window starts sliding left when the deal is this far along
const SLIDE_FROM = 0.55;
// touch screens: how long the deck takes to slide out by itself, in ms
const OPEN = 1000;

// the deck's shadow: a light periwinkle, to suit the lavender cards
const SHADOW = '110, 122, 205'; // r, g, b
const SHADOW_STRENGTH = 0.3; // 0 = none, 1 = solid

export function scrollDeal(node: HTMLElement) {
  const pin = node.querySelector<HTMLElement>('.deal-pin');
  const row = node.querySelector<HTMLElement>('.deal-row');
  if (!pin || !row) return;
  const cards = Array.from(row.querySelectorAll<HTMLElement>('.deal-card'));

  // in the middle of the rows, so on desktop (two rows) there's no empty row's worth of space under the deck
  const deck = createDeck(row, SHADOW, SHADOW_STRENGTH, true);
  let frame = 0;
  let dealt = false;
  let pinTop = 0;
  let deal = 0; // px of scrolling
  let slide = 0; // px the row is wider than its space
  // touch screens: the row is swiped, and the deck opens by itself
  let swipes = false;
  let opened = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0; // how far along, 0 to 1
  let opening = 0; // its animation frame
  let inView = false;

  // px scrolled since the deck started opening
  const getScrolled = () =>
    pinTop - node.getBoundingClientRect().top - document.documentElement.clientHeight * START;

  // the cards ease after the scroll (scroll-follow.ts), so they glide to a stop when scrolling does
  const eased = follow(
    (scrolled) => {
      if (!dealt) return;
      const progress = Math.min(1, Math.max(0, scrolled / deal));
      const slid = Math.min(slide, Math.max(0, scrolled - deal * SLIDE_FROM));
      deck.place(progress, slid);
    },
    { rest: 0.5 } // px
  );

  // jump: straight there, no easing (after measuring)
  const update = (jump = false) => {
    frame = 0;
    if (!dealt) return;
    // only the part that moves the cards: before and after it, nothing needs easing
    const scrolled = Math.min(Math.max(deal, deal * SLIDE_FROM + slide), Math.max(0, getScrolled()));
    eased.to(scrolled, jump);
  };
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(() => update());
  };

  const clear = () => {
    eased.stop();
    node.style.height = '';
    pin.style.top = '';
    deck.clear();
  };

  // slides the deck out, once
  const open = () => {
    if (opening || opened >= 1) return;
    const began = performance.now();
    for (const card of cards) card.style.willChange = 'translate, rotate, scale';
    const step = (now: number) => {
      opened = Math.min(1, Math.max(0, (now - began) / OPEN));
      if (swipes) deck.place(opened);
      if (opened < 1) {
        opening = requestAnimationFrame(step);
        return;
      }
      for (const card of cards) card.style.willChange = '';
      node.classList.add('is-open');
    };
    opening = requestAnimationFrame(step);
  };

  const measure = () => {
    // not innerHeight: that jumps on phones as their toolbar hides
    const vh = document.documentElement.clientHeight;
    // lg+: if the wrapped rows are too tall to pin on this screen, one row that slides instead. tried and set
    // in one go, so the page never draws the in-between
    row.classList.remove('is-one-row');
    const oneRow = window.innerWidth >= 1024 && pin.offsetHeight + 24 > vh;
    row.classList.toggle('is-one-row', oneRow);

    // both are the laid-out sizes, whatever the cards are doing
    const last = cards[cards.length - 1];
    const css = getComputedStyle(row);
    const space = row.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
    slide = Math.max(0, last.offsetLeft + last.offsetWidth - cards[0].offsetLeft - space);

    swipes = isTouch() && slide > 1;
    node.classList.toggle('is-swipe', swipes);
    node.classList.toggle('is-open', swipes && opened >= 1);
    if (swipes) {
      if (dealt) clear();
      dealt = false;
      node.classList.remove('is-dealt');
      deck.measure();
      deck.place(opened);
      if (inView) open();
      return;
    }

    const fits = pin.offsetHeight + 24 <= vh;
    if (!fits) {
      clear();
      dealt = false;
      node.classList.remove('is-dealt');
      return;
    }
    dealt = true;
    node.classList.add('is-dealt');
    row.scrollLeft = 0;

    deck.measure();
    deal = vh * DEAL;
    const scrolling = Math.max(deal, slide ? deal * SLIDE_FROM + slide : 0);

    pinTop = Math.round((vh - pin.offsetHeight) / 2);
    pin.style.top = `${pinTop}px`;
    node.style.height = `${Math.round(pin.offsetHeight + scrolling + vh * (START + HOLD))}px`;
    update(true);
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
  // open the deck once a good part of it is on screen
  const observer = new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      if (inView && swipes) open();
    },
    { threshold: 0.35 }
  );
  observer.observe(row);
  row.addEventListener('click', onTap);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', measure);

  return {
    destroy() {
      cancelAnimationFrame(frame);
      eased.stop();
      resizeObserver.disconnect();
      observer.disconnect();
      cancelAnimationFrame(opening);
      row.removeEventListener('click', onTap);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
    }
  };
}
