/**
 * Scroll grow: a card starts a bit smaller, and grows to its full size as it scrolls up the screen. Scrolling back up
 * shrinks it again. Cards next to each other grow as one, around the middle of their grid.
 *
 * On phones the projects are a row that swipes sideways, and the whole row grows as one, once the panel is white.
 *
 * Usage: <button use:scrollGrow>, or use:scrollGrow={{ afterPanel: true }} to wait until the <section use:scrollFade>
 * it's in has faded to white (the first project). Used by the projects.
 *
 * It sets `scale` (not `transform`), so the card's hover lift still works on top.
 */
import { follow } from './scroll-follow';

const SMALL = 0.8; // its size at the start (1 = full size)
const SMALL_PHONE = 0.88;
// where the card's top edge is when it starts and ends growing, as a share of the screen's height (0 = the top)
const FROM = 0.95;
const TO = 0.5;
const TO_AFTER_PANEL = 0.06;

export function scrollGrow(node: HTMLElement, { afterPanel = false } = {}) {
  const panel = node.closest('section');
  const grid = node.parentElement;
  if (!panel || !grid) return;
  let frame = 0;

  const isPhone = () => window.innerWidth < 640; // same as the swiping row in app.css

  const eased = follow((progress) => {
    const small = isPhone() ? SMALL_PHONE : SMALL;
    node.style.scale = progress < 1 ? String(small + (1 - small) * progress) : '';
  });

  const update = () => {
    frame = 0;
    // not innerHeight: that jumps on phones as their toolbar hides
    const vh = document.documentElement.clientHeight;
    // it grows downward and around the middle of the grid, so neighbors stay lined up and the space above stays the same
    const phone = isPhone();
    const r = panel.getBoundingClientRect();
    const middle = grid.getBoundingClientRect();
    const left = r.left + node.offsetLeft - grid.scrollLeft;
    const start = phone ? grid.offsetTop : node.offsetTop;
    node.style.transformOrigin = `${middle.left + middle.width / 2 - left}px ${start - node.offsetTop}px`;

    const top = r.top + start;
    // the panel is all white when its top reaches the top of the screen
    const progress = afterPanel || phone
      ? -r.top / Math.max(120, start - vh * TO_AFTER_PANEL)
      : (vh * FROM - top) / (vh * (FROM - TO));
    // off screen: no need to ease
    eased.to(Math.min(1, Math.max(0, progress)), top + node.offsetHeight < 0 || top > vh);
  };
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  grid.addEventListener('scroll', onScroll, { passive: true });

  return {
    destroy() {
      cancelAnimationFrame(frame);
      eased.stop();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      grid.removeEventListener('scroll', onScroll);
      node.style.scale = node.style.transformOrigin = '';
    }
  };
}
