const THUMB = 0.3;

export function rowScrollbar(bar: HTMLElement) {
  const row = bar.nextElementSibling as HTMLElement;
  const thumb = bar.querySelector<HTMLElement>('.row-scrollbar-thumb')!;

  const update = () => {
    const room = row.scrollWidth - row.clientWidth;
    const progress = room > 0 ? Math.min(1, Math.max(0, row.scrollLeft / room)) : 0;
    thumb.style.width = `${THUMB * 100}%`;
    thumb.style.left = `${progress * (1 - THUMB) * 100}%`;
  };

  const onDrag = (e: PointerEvent) => {
    if (e.type === 'pointerdown') bar.setPointerCapture(e.pointerId);
    else if (!bar.hasPointerCapture(e.pointerId)) return;
    const r = bar.getBoundingClientRect();
    const progress = ((e.clientX - r.left) / r.width - THUMB / 2) / (1 - THUMB);
    row.scrollLeft = progress * (row.scrollWidth - row.clientWidth);
  };

  const resized = new ResizeObserver(update);
  resized.observe(row);
  row.addEventListener('scroll', update, { passive: true });
  bar.addEventListener('pointerdown', onDrag);
  bar.addEventListener('pointermove', onDrag);
  return {
    destroy() {
      resized.disconnect();
      row.removeEventListener('scroll', update);
      bar.removeEventListener('pointerdown', onDrag);
      bar.removeEventListener('pointermove', onDrag);
    }
  };
}
