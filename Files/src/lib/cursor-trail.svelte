<script lang="ts">
  import { onMount } from 'svelte';

  const GAP = [24, 68]; // px of mouse travel before the next star
  const SCATTER = [-9, 9]; // px a star lands off the mouse's path
  const SIZE = [0.7, 1.35]; // rem
  const LIFE = [500, 800]; // ms to fade out

  const MEDIA = 'img, video, iframe, image, [data-no-trail]';
  const REACH = [[0, 0], [-11, -11], [11, -11], [-11, 21], [11, 21]];

  const pick = ([min, max]: number[]) => min + Math.random() * (max - min);

  const isMedia = (x: number, y: number) => {
    for (const el of document.elementsFromPoint(x, y)) {
      if (el.matches(MEDIA)) return true;
      const { backgroundColor, opacity } = getComputedStyle(el);
      if (opacity === '1' && /^rgb\(/.test(backgroundColor)) return false;
    }
    return false;
  };
  const touchesMedia = (x: number, y: number) => REACH.some(([dx, dy]) => isMedia(x + dx, y + dy));

  let layer: HTMLDivElement;

  onMount(() => {
    let last: { x: number; y: number } | null = null;
    let gap = pick(GAP);

    const drop = (pathX: number, pathY: number) => {
      const x = pathX + pick(SCATTER);
      const y = pathY + pick(SCATTER);
      if (touchesMedia(x, y)) return;
      const star = document.createElement('span');
      star.className = 'trail-star';
      star.textContent = '★';
      star.style.left = `${x}px`;
      star.style.top = `${y}px`;
      star.style.rotate = `${pick([-36, 36])}deg`;
      star.style.fontSize = `${pick(SIZE)}rem`;
      layer.append(star);
      star.animate(
        [
          { opacity: 0.5, translate: '-50% -50%' },
          { opacity: 0, translate: '-50% calc(-50% + 10px)' }
        ],
        { duration: pick(LIFE), easing: 'ease-out', fill: 'forwards' }
      ).onfinish = () => star.remove();
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const { clientX: x, clientY: y } = event;
      if (!last) {
        last = { x, y };
        return;
      }
      for (let n = 0; n < 8; n++) {
        const distance = Math.hypot(x - last.x, y - last.y);
        if (distance < gap) return;
        drop(last.x, last.y);
        last = { x: last.x + ((x - last.x) * gap) / distance, y: last.y + ((y - last.y) * gap) / distance };
        gap = pick(GAP);
      }
      last = { x, y };
    };
    const leave = () => (last = null);

    const scroll = () => {
      for (const star of [...layer.children] as HTMLElement[]) {
        if (touchesMedia(parseFloat(star.style.left), parseFloat(star.style.top))) star.remove();
      }
    };

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', scroll, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('scroll', scroll);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  });
</script>

<div bind:this={layer} class="cursor-trail" aria-hidden="true"></div>
