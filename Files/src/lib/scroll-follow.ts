/**
 * Scroll follow: lets a scroll effect trail the scroll a little and ease into place, so that when scrolling
 * stops it glides to a stop instead of freezing on the spot.
 *
 * Usage: const eased = follow((value) => draw(value));
 *        on scroll: eased.to(where the scroll says it should be)   (eased.to(value, true) jumps straight there)
 *
 * apply gets the eased value every frame until it has caught up, then nothing runs until the next to().
 */

// how softly effects catch up with the scroll, in ms: roughly how long they keep easing after scrolling
// stops is three times this. higher = smoother but further behind. shared with scroll-lineup and scroll-unfold
export const SETTLE = 160;

export function follow(apply: (value: number) => void, { settle = SETTLE, rest = 0.001 } = {}) {
  let shown = NaN; // the value drawn now
  let target = 0; // the value the scroll says
  let frame = 0;
  let last = 0; // when the previous frame ran, 0 when at rest

  const step = (now: number) => {
    frame = 0;
    // at most 50ms, so a hiccup doesn't turn into a jump
    const time = Math.min(50, last ? now - last : 16);
    const gap = target - shown;
    shown = Math.abs(gap) < rest ? target : shown + gap * (1 - Math.exp(-time / settle));
    apply(shown);
    last = shown === target ? 0 : now;
    if (shown !== target) frame = requestAnimationFrame(step);
  };

  return {
    to(value: number, jump = false) {
      target = value;
      if (jump || Number.isNaN(shown)) {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
        shown = value;
        apply(value);
      } else if (!frame) {
        step(performance.now());
      }
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };
}
