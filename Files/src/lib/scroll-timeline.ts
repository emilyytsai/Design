/**
 * Scroll-driven timeline: as the page scrolls, the line fills down at a slower pace, the star of
 * each row it reaches lights up (the newest one gets a halo), and each row's text rolls up into place
 * line by line from behind a clipped edge. Scrolling back up runs it in reverse.
 *
 * Usage: <ol class="timeline" use:scrollTimeline>
 *          <li class="timeline-item"> <span class="timeline-star"> ... <p data-roll>text</p>
 *   data-roll:         plain text, split into its visual lines (split again when the width changes)
 *   data-roll="whole": rolls as one line and keeps its markup, for short text with elements inside
 *
 * Plays for everyone, whatever their motion setting. Without JavaScript the timeline just shows in full. styles: .timeline in app.css
 */

// where things happen, as a fraction of the screen's height from the top
const START = 0.68; // the line starts filling when the first star gets here
const END = 0.4; // and is full when the last star gets here. further from START = slower line
const REVEAL = 0.88; // a row's text starts rolling in, a bit before it turns active

const GLIDE = 110; // ms: how softly the line catches up after a scroll. higher = softer, lower = tighter
const HOLD = 10; // px the line has to go back above a lit star before it goes out

export function scrollTimeline(node: HTMLElement) {
  const rows = Array.from(node.querySelectorAll<HTMLElement>('.timeline-item')).map((el) => ({
    el,
    star: el.querySelector<HTMLElement>('.timeline-star')!,
    texts: Array.from(el.querySelectorAll<HTMLElement>('[data-roll]')).map((textEl) => ({
      el: textEl,
      html: textEl.innerHTML,
      text: (textEl.textContent ?? '').replace(/\s+/g, ' ').trim(),
      whole: textEl.dataset.roll === 'whole'
    }))
  }));
  if (!rows.length) return;

  const makeLine = () => {
    const line = document.createElement('span');
    line.className = 'roll-line';
    const inner = document.createElement('span');
    inner.className = 'roll-inner';
    line.append(inner);
    return { line, inner };
  };

  // --- line splitting: lay the words out normally, group them by their top edge, then rebuild the
  // text as one clipped wrapper per line ---
  const split = () => {
    // every text goes back to plain first, so all the measuring happens on the natural layout
    for (const row of rows) {
      for (const t of row.texts) {
        if (t.whole) {
          t.el.innerHTML = t.html;
          continue;
        }
        t.el.textContent = '';
        t.text.split(' ').forEach((word, i) => {
          if (i) t.el.append(' ');
          // lines can also break after a hyphen, so "student-facing" is measured as two pieces
          word.split(/(?<=-)(?=.)/).forEach((piece, p) => {
            const span = document.createElement('span');
            span.textContent = piece;
            if (p) span.dataset.joined = '';
            t.el.append(span);
          });
        });
      }
    }

    const measured = rows.map((row) =>
      row.texts.map((t) => {
        if (t.whole) return [];
        const lines: string[] = [];
        let top = -Infinity;
        for (const span of Array.from(t.el.children) as HTMLElement[]) {
          if (span.offsetTop - top > 4) {
            lines.push('');
            top = span.offsetTop;
          }
          // a space goes before every word, except the second half of a hyphenated one
          lines[lines.length - 1] += ('joined' in span.dataset ? '' : ' ') + span.textContent;
        }
        return lines;
      })
    );

    rows.forEach((row, r) => {
      row.texts.forEach((t, i) => {
        if (t.whole) {
          const { line, inner } = makeLine();
          inner.append(...Array.from(t.el.childNodes));
          t.el.append(line);
          return;
        }
        t.el.textContent = '';
        measured[r][i].forEach((text, n) => {
          const { line, inner } = makeLine();
          // each line keeps its leading space (collapsed on screen), so words stay apart between lines for
          // screen readers and copying
          inner.textContent = n ? text : text.trimStart();
          line.style.setProperty('--line', String(n));
          t.el.append(line);
        });
      });
    });
  };

  // --- scroll: the scroll position says where the line should end (target); the line then glides there
  // and settles, and the stars follow the line itself, so one lights up just as the line touches it ---
  let frame = 0;
  let lastTime = 0;
  let pos: number | null = null; // how far down the line is drawn, in px from the first star
  let active = -1;

  const update = (now = performance.now()) => {
    frame = 0;
    // not innerHeight: that jumps on phones as their toolbar hides
    const vh = document.documentElement.clientHeight;
    const centers = rows.map(({ star }) => {
      const r = star.getBoundingClientRect();
      return r.top + r.height / 2;
    });
    const first = centers[0];
    const track = centers[centers.length - 1] - first || 1;

    // starts with the first star at START and is full once the last one is at END. the gap between the
    // two is extra scrolling, which makes the line move slower than the page
    const progress = (vh * START - first) / (track + vh * (START - END));
    // a little past both ends, so the first star can switch off and the last one on
    const target = Math.min(1.02, Math.max(-0.02, progress)) * track;

    if (pos === null) pos = target;
    const elapsed = lastTime ? Math.min(now - lastTime, 50) : 16;
    pos += (target - pos) * (1 - Math.exp(-elapsed / GLIDE));
    const settled = Math.abs(target - pos) < 0.3;
    if (settled) pos = target;

    node.style.setProperty('--track', `${track}px`);
    node.style.setProperty('--fill', String(Math.min(1, Math.max(0, pos / track))));

    // a lit star only goes out once the line is clearly back above it, so stopping right on one
    // doesn't make it flicker
    const tip = pos;
    const wasActive = active;
    active = centers.filter((y, i) => y - first <= tip + (i <= wasActive ? HOLD : 0)).length - 1;
    rows.forEach(({ el }, i) => {
      el.classList.toggle('is-reached', i <= active);
      el.classList.toggle('is-active', i === active);
      // rolls in on the way up the screen; resets only once it's fully off the bottom, out of sight
      if (centers[i] <= vh * REVEAL) el.classList.add('is-rolled');
      else if (el.getBoundingClientRect().top > vh) el.classList.remove('is-rolled');
    });

    lastTime = settled ? 0 : now;
    if (!settled) frame = requestAnimationFrame(update);
  };
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  split();
  node.classList.add('is-scroll-driven');
  update();

  // lines only change when the width does (phones resize the height as their toolbar hides)
  let width = node.clientWidth;
  const resizeObserver = new ResizeObserver(() => {
    if (node.clientWidth !== width) {
      width = node.clientWidth;
      split();
    }
    onScroll();
  });
  resizeObserver.observe(node);

  // the web fonts change where lines break
  let destroyed = false;
  document.fonts?.ready.then(() => {
    if (destroyed) return;
    split();
    onScroll();
  });

  // touch screens: tapping a row spins its star once, like hovering it does with a mouse (that part is
  // in app.css). a tap during a spin is ignored, so it always finishes its turn
  const onTap = (event: MouseEvent) => {
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const star = rows.find(({ el }) => el.contains(event.target as Node))?.star;
    if (!star || star.getAnimations().some((a) => a.id === 'tap-spin')) return;
    star.animate(
      { rotate: ['12deg', '372deg'] },
      { id: 'tap-spin', duration: 900, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' }
    );
  };
  node.addEventListener('click', onTap);

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  return {
    destroy() {
      destroyed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      node.removeEventListener('click', onTap);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      node.classList.remove('is-scroll-driven');
      for (const row of rows) for (const t of row.texts) t.el.innerHTML = t.html;
    }
  };
}
