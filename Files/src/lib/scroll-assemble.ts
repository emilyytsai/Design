/**
 * Scroll-assembled heading: the heading's letters start a little spaced out, fanning out from the
 * middle letter, and slide together as the heading scrolls up from the bottom of the screen to the
 * middle. Scrolling back down spaces them out again.
 *
 * On touch screens the letters slide together by themselves once the heading is a little way up the screen,
 * and slide apart again when scrolling back up moves it back down past that point (.assemble-plays in app.css).
 *
 * Usage: <h4 use:scrollAssemble>Some heading</h4>
 *
 * Each word is wrapped so it never breaks mid-word, and each letter is its own inline-block so it
 * can move. Screen readers get the plain heading text through aria-label. For reduced motion the
 * heading is left as plain text. styles: .assemble-* in app.css
 */
import { isTouch } from './touch';
import { follow } from './scroll-follow';

// how far apart each letter starts from its neighbour, in px (less on narrow screens)
const getStep = () => (window.innerWidth < 640 ? 5 : 10);

export function scrollAssemble(node: HTMLElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const original = node.innerHTML;
  const text = (node.textContent ?? '').replace(/\s+/g, ' ').trim();

  // rebuild the heading as words of letters (spaces stay plain text, so lines still wrap there)
  node.textContent = '';
  node.setAttribute('aria-label', text);
  node.classList.add('assemble-heading');
  const letters: HTMLElement[] = [];
  text.split(' ').forEach((word, w) => {
    if (w > 0) {
      node.append(' ');
      letters.push(document.createElement('span')); // the space still counts toward the spread
    }
    const wordEl = document.createElement('span');
    wordEl.className = 'assemble-word';
    wordEl.setAttribute('aria-hidden', 'true');
    for (const ch of word) {
      const letter = document.createElement('span');
      letter.className = 'assemble-letter';
      letter.textContent = ch;
      wordEl.append(letter);
      letters.push(letter);
    }
    node.append(wordEl);
  });

  const center = Math.floor(letters.length / 2);

  const restore = () => {
    node.innerHTML = original;
    node.removeAttribute('aria-label');
    node.classList.remove('assemble-heading', 'assemble-plays', 'is-gathered');
  };

  if (isTouch()) {
    const step = getStep();
    letters.forEach((el, i) => el.style.setProperty('--from', `${(i - center) * step}px`));
    node.classList.add('assemble-plays');
    // the line it gathers above and spreads below: the bottom fifth of the screen is left out. leaving through
    // the top (scrolling on down) keeps it gathered
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) node.classList.add('is-gathered');
        else if (entry.boundingClientRect.top > 0) node.classList.remove('is-gathered');
      },
      { rootMargin: '0px 0px -20% 0px', threshold: 0 }
    );
    observer.observe(node);
    return {
      destroy() {
        observer.disconnect();
        restore();
      }
    };
  }

  let frame = 0;

  // the letters ease after the scroll (scroll-follow.ts), so they glide to a stop when scrolling does
  const eased = follow((progress) => {
    const spread = 1 - progress;
    const step = getStep();
    letters.forEach((el, i) => {
      if (!el.isConnected) return; // the placeholders for spaces
      const d = i - center;
      el.style.transform = spread ? `translateX(${d * step * spread}px)` : '';
    });
  });

  const update = () => {
    const r = node.getBoundingClientRect();
    const vh = window.innerHeight;
    // 0 while the heading is still at (or below) the bottom of the screen, 1 once it reaches the middle
    const progress = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.5)));
    // off screen: no need to ease
    eased.to(progress, r.bottom < 0 || r.top > vh);
  };

  const onScroll = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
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
      restore();
    }
  };
}
