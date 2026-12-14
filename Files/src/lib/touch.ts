/**
 * Phones and tablets. There the page scrolls on its own, a little ahead of any script that follows it, so
 * scroll effects that track the finger look laggy. They play by themselves instead, see the scroll-*.ts files.
 */
export const isTouch = () => window.matchMedia('(pointer: coarse)').matches;
