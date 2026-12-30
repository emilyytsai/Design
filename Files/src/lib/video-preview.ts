/**
 * Video preview: a silent, looping video over a card's still image. It plays only while the card is on screen. The
 * still is the video's first frame and shows until the video is really playing. If the video can't load or play, a screenshot (data-backup) replaces it.
 *
 * Usage: <video use:videoPreview={paused} src="..." data-backup="..." loop playsinline preload="none"></video>
 * paused: holds it on its current frame, for while the case study is open
 */
export function videoPreview(node: HTMLVideoElement, paused = false) {
  let onScreen = false;
  node.muted = true; // browsers only autoplay silent videos

  const useBackup = async () => {
    const still = node.parentElement?.querySelector('img');
    const src = node.dataset.backup;
    if (!still || !src || still.classList.contains('is-backup') || node.classList.contains('is-playing')) return;
    const image = new Image();
    image.src = src;
    // if the screenshot can't load either, the first frame stays
    if (!(await image.decode().then(() => true, () => false))) return;
    if (node.classList.contains('is-playing')) return;
    still.src = src;
    still.style.objectPosition = '';
    still.classList.add('is-backup');
  };
  node.addEventListener('error', useBackup);

  const update = () => {
    if (onScreen && !paused)
      node.play().catch((e) => {
        if (e.name !== 'AbortError') useBackup(); // AbortError only means it was paused again before it started
      });
    else node.pause();
  };
  const onPlaying = () => node.classList.add('is-playing');
  node.addEventListener('playing', onPlaying);

  // starts loading a screen before it's needed
  const loader = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      node.preload = 'auto';
      loader.disconnect();
    },
    { rootMargin: '100% 0px' }
  );
  loader.observe(node);

  const inView = new IntersectionObserver(
    (entries) => {
      onScreen = entries[entries.length - 1].intersectionRatio >= 0.35;
      update();
    },
    { threshold: [0, 0.35] }
  );
  inView.observe(node);

  return {
    update(value: boolean) {
      paused = value;
      update();
    },
    destroy() {
      loader.disconnect();
      inView.disconnect();
      node.removeEventListener('playing', onPlaying);
      node.removeEventListener('error', useBackup);
      node.pause();
    }
  };
}

/** What a card's preview shows right now: the video's current frame if it has started, or else the still image. */
export function previewStill(shot: Element, image: string) {
  const video = shot.querySelector<HTMLVideoElement>('video.is-playing');
  const img = shot.querySelector('img');
  const shown = video ?? img;
  const position = shown ? getComputedStyle(shown).objectPosition : '';
  if (!video) return { src: img?.currentSrc || image, position };
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext('2d')?.drawImage(video, 0, 0);
  return { src: canvas.toDataURL('image/jpeg', 0.92), position };
}
