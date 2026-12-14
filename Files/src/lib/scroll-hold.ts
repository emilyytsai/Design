/**
 * Scroll hold: a panel stops in the middle of the screen and stays there for a bit of scrolling before the
 * page moves on, like the Experience section does (scroll-deal.ts). On contact, the icons roll in as it stops.
 *
 * Usage: <div use:scrollHold> <div> the panel... </div> </div>
 *
 * The pinning is plain `position: sticky`; this makes the outer element tall enough to scroll through. If the
 * panel doesn't fit on the screen, or without JavaScript, it scrolls by as usual. Touch screens skip it too:
 * under a finger, a panel that stops moving feels like the page got stuck.
 */
import { isTouch } from './touch';

// how much scrolling the panel stays put for, as a share of the screen's height. higher = longer
const HOLD = 0.4;

export function scrollHold(node: HTMLElement) {
  if (isTouch()) return;
  const panel = node.firstElementChild as HTMLElement | null;
  if (!panel) return;

  const clear = () => {
    node.style.height = '';
    panel.style.position = '';
    panel.style.top = '';
  };

  const measure = () => {
    // not innerHeight: that jumps on phones as their toolbar hides
    const vh = document.documentElement.clientHeight;
    const height = panel.offsetHeight;
    if (height + 24 > vh) return clear();
    panel.style.position = 'sticky';
    panel.style.top = `${Math.round((vh - height) / 2)}px`;
    node.style.height = `${Math.round(height + vh * HOLD)}px`;
  };

  measure();
  // runs when the width changes, and when the web fonts change how tall the panel is
  const resizeObserver = new ResizeObserver(measure);
  resizeObserver.observe(panel);
  window.addEventListener('resize', measure);

  return {
    destroy() {
      resizeObserver.disconnect();
      window.removeEventListener('resize', measure);
      clear();
    }
  };
}
