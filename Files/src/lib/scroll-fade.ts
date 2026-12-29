/**
 * Scroll fade: a panel comes up in its own light grey and fades into the white page as it reaches the top of the
 * screen. Scrolling back up brings the grey back.
 *
 * Usage: <section use:scrollFade>
 */
import { follow } from './scroll-follow';

const GREY = [239, 239, 242]; // #efeff2, same as .panel-plum in app.css
const WHITE = 255;
// where the panel's top edge is when the fade starts and ends, as a share of the screen's height (0 = the top)
const FROM = 0.4;
const TO = 0;

export function scrollFade(node: HTMLElement) {
  let frame = 0;

  // the color eases after the scroll (scroll-follow.ts), like the other scroll effects
  const eased = follow((progress) => {
    node.style.backgroundColor = `rgb(${GREY.map((c) => c + (WHITE - c) * progress).join(' ')})`;
  });

  const update = () => {
    frame = 0;
    // not innerHeight: that jumps on phones as their toolbar hides
    const screen = document.documentElement.clientHeight;
    const r = node.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (FROM - r.top / screen) / (FROM - TO)));
    // off screen: no need to ease
    eased.to(progress, r.bottom < 0 || r.top > screen);
  };
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  return {
    destroy() {
      cancelAnimationFrame(frame);
      eased.stop();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    }
  };
}
