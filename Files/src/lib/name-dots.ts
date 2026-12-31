const HOVER = { write: 1200, erase: 800, black: 0, hold: 1600 };
const TAP = { write: 1000, erase: 700, black: 0, hold: 400 };
const IDLE = { write: 1700, erase: 1400, black: 0.35, hold: -325 };
const SWITCH = 200;
const BAND = 0.4;
const SCATTER = 0.16;
const IDLE_RETURN = 3000;
const IDLE_REST = 8000;
const COLOR = '#8496f5';
const INK = '#1f1f1f';
const COVERAGE = 0.3;
const HAIRLINE = 0.08;
const SOLID = 0.75;
const CAT_WIDTH = 360;
const GRIDS = [
  { from: 1024, pitch: 4.27, dot: 3.4 },
  { from: 640, pitch: 2.8, dot: 2.2 },
  { from: 0, pitch: 3.5, dot: 3.2 }
];

type Dot = { col: number; row: number; turn: number };

const ease = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;
const unease = (t: number) => Math.acos(1 - 2 * t) / Math.PI;
const clamp = (t: number) => Math.min(1, Math.max(0, t));

function drawLetters(ctx: CanvasRenderingContext2D, node: HTMLElement, pad: number) {
  const box = node.getBoundingClientRect();
  const shrink = box.width / node.offsetWidth || 1;
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const text = walker.currentNode as Text;
    const style = getComputedStyle(text.parentElement!);
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    for (let i = 0; i < text.data.length; i++) {
      if (!text.data[i].trim()) continue;
      range.setStart(text, i);
      range.setEnd(text, i + 1);
      const rect = range.getBoundingClientRect();
      const ascent = ctx.measureText(text.data[i]).fontBoundingBoxAscent;
      ctx.fillText(text.data[i], (rect.left - box.left) / shrink + pad, (rect.top - box.top) / shrink + pad + ascent);
    }
  }
}

function findDots(node: HTMLElement, width: number, height: number, pad: number, pitch: number) {
  const scale = 4;
  const sample = document.createElement('canvas');
  sample.width = Math.ceil(width * scale);
  sample.height = Math.ceil(height * scale);
  const ctx = sample.getContext('2d', { willReadFrequently: true })!;
  ctx.scale(scale, scale);
  drawLetters(ctx, node, pad);
  const { data } = ctx.getImageData(0, 0, sample.width, sample.height);
  const cell = pitch * scale;
  const cols = Math.floor(sample.width / cell);
  const rows = Math.floor(sample.height / cell);
  const cover: number[][] = [];
  for (let col = 0; col < cols; col++) {
    cover.push([]);
    for (let row = 0; row < rows; row++) {
      let ink = 0;
      let total = 0;
      for (let y = Math.round(row * cell); y < Math.round((row + 1) * cell); y++) {
        for (let x = Math.round(col * cell); x < Math.round((col + 1) * cell); x++) {
          ink += data[(y * sample.width + x) * 4 + 3];
          total += 255;
        }
      }
      cover[col].push(ink / total);
    }
  }
  const at = (col: number, row: number) => cover[col]?.[row] ?? 0;
  const dots: Dot[] = [];
  for (let col = 0; col < cols; col++) {
    for (let row = 0; row < rows; row++) {
      const ink = at(col, row);
      const [left, right, up, down] = [at(col - 1, row), at(col + 1, row), at(col, row - 1), at(col, row + 1)];
      const peak = (ink > left && ink >= right) || (ink > up && ink >= down);
      const thin = ink >= HAIRLINE && peak && Math.max(left, right, up, down) < SOLID;
      if (ink >= COVERAGE || thin) dots.push({ col, row, turn: Math.random() });
    }
  }
  return dots;
}

export function nameDots(node: HTMLElement) {
  const canvas = document.createElement('canvas');
  canvas.className = 'name-dots';
  canvas.setAttribute('aria-hidden', 'true');
  node.append(canvas);
  const ctx = canvas.getContext('2d')!;

  const letters = document.createElement('canvas');
  let dots: Dot[] = [];
  let pitch = 0;
  let ratio = 1;
  let builtFor = '';
  let pad = 0;
  let width = 0;
  let height = 0;
  let size = 0;
  let written = 0;
  let cleared = 0;
  let motion: 'write' | 'erase' | 'sweep' = 'write';
  let style = IDLE;
  let black = IDLE.black;
  let jitter: number[] = [];
  let last = 0;
  let frame = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let hovered = false;
  let tapped = false;
  let inView = false;
  let gone = false;
  let entered = false;

  const build = () => {
    const cat = document.querySelector<HTMLImageElement>('.portrait picture img');
    const key = [node.offsetWidth, node.offsetHeight, cat?.offsetWidth, window.devicePixelRatio].join();
    if (key === builtFor) return;
    builtFor = key;
    const grid = GRIDS.find(({ from }) => window.innerWidth >= from)!;
    const scale = (cat?.offsetWidth || CAT_WIDTH) / CAT_WIDTH;
    ratio = window.devicePixelRatio || 1;
    pad = Math.ceil(node.offsetHeight * 0.2);
    width = node.offsetWidth + pad * 2;
    height = node.offsetHeight + pad * 2;
    size = grid.dot * scale;
    pitch = grid.pitch * scale;
    dots = findDots(node, width, height, pad, pitch);
    const phase = Math.random() * Math.PI * 2;
    jitter = Array.from({ length: Math.ceil(height / pitch) }, (_, row) => {
      const wave = (Math.sin(row * 0.55 + phase) + 1) / 2;
      return (wave * 0.8 + Math.random() * 0.2) * SCATTER;
    });
    canvas.width = letters.width = Math.round(width * ratio);
    canvas.height = letters.height = Math.round(height * ratio);
    const ink = letters.getContext('2d')!;
    ink.scale(ratio, ratio);
    ink.fillStyle = INK;
    drawLetters(ink, node, pad);
    canvas.style.cssText = `left:${-pad}px;top:${-pad}px;width:${width}px;height:${height}px`;
  };

  const travel = () => 1 + SCATTER + black + BAND;

  const draw = () => {
    const cell = pitch * ratio;
    const radius = (size * ratio) / 2;
    const first = (dots[0]?.col ?? 0) - 1;
    const span = (dots[dots.length - 1]?.col ?? 0) + 2 - first;
    const front = ease(written) * travel();
    const back = cleared ? ease(cleared) * (1 + SCATTER + BAND) - BAND : -Infinity;
    const fronts = jitter.map((late) => Math.floor(first + (front - late) * span));
    const backs = jitter.map((late) => Math.floor(first + (back - late) * span));
    const finished = motion === 'erase' ? written === 0 : motion === 'sweep' && (cleared === 1 || back - SCATTER >= front);
    if (finished) written = cleared = 0;
    node.classList.toggle('is-dotted', written > 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!written) return finished;
    ctx.fillStyle = INK;
    ctx.beginPath();
    jitter.forEach((_, row) => {
      const top = Math.round(row * cell);
      const tall = Math.round((row + 1) * cell) - top;
      const from = fronts[row] <= first ? 0 : fronts[row] * cell;
      if (from < canvas.width) ctx.roundRect(from, top, canvas.width - from, tall, from ? [cell / 2, 0, 0, cell / 2] : 0);
      if (backs[row] > first) ctx.roundRect(0, top, backs[row] * cell, tall, [0, cell / 2, cell / 2, 0]);
    });
    ctx.fill();
    ctx.globalCompositeOperation = 'source-in';
    ctx.drawImage(letters, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    const inked = new Path2D();
    const colored = new Path2D();
    for (const { col, row, turn } of dots) {
      if (col >= fronts[row] || col < backs[row]) continue;
      const at = (col - first) / span;
      const blue = Math.min(front - jitter[row] - at - black, at - back + jitter[row]) / BAND;
      const path = blue > turn ? colored : inked;
      const x = (col + 0.5) * cell;
      const y = (row + 0.5) * cell;
      path.moveTo(x + radius, y);
      path.arc(x, y, radius, 0, Math.PI * 2);
    }
    ctx.fill(inked);
    ctx.fillStyle = COLOR;
    ctx.fill(colored);
    return finished;
  };

  const step = (now: number) => {
    const passed = Math.max(0, now - last);
    last = Math.max(last, now);
    if (black !== style.black) {
      const front = ease(written) * travel();
      const change = (passed / SWITCH) * IDLE.black;
      black = black > style.black ? Math.max(style.black, black - change) : Math.min(style.black, black + change);
      written = unease(clamp(front / travel()));
    }
    written = clamp(written + (motion === 'erase' ? -passed / style.erase : passed / style.write));
    cleared = clamp(cleared + (motion === 'sweep' ? passed : -passed) / style.erase);
    const finished = draw();
    const settled = motion === 'write' && written === 1 && cleared === 0 && black === style.black;
    frame = finished || settled ? 0 : requestAnimationFrame(step);
  };

  const run = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };

  const show = (next: typeof IDLE) => {
    style = next;
    if (!frame && written === 0) {
      build();
      black = style.black;
    }
    motion = 'write';
    run();
  };

  const hide = () => {
    if (!frame && written === 0) return;
    motion = style === IDLE || cleared > 0 ? 'sweep' : 'erase';
    run();
  };

  const rest = (wait: number) => {
    clearTimeout(timer);
    if (inView && !hovered && !gone) timer = setTimeout(() => play(IDLE), wait);
  };

  const play = (next: typeof IDLE) => {
    if (document.hidden) return rest(IDLE_REST);
    show(next);
    clearTimeout(timer);
    timer = setTimeout(() => {
      tapped = false;
      hide();
      rest(next.erase + IDLE_REST);
    }, next.write + next.hold);
  };

  const enter = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') {
      tapped = true;
      return play(TAP);
    }
    hovered = true;
    clearTimeout(timer);
    show(HOVER);
  };

  const leave = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    hovered = false;
    hide();
    rest(HOVER.erase + IDLE_REST);
  };

  const tapAway = (event: PointerEvent) => {
    if (!tapped || node.contains(event.target as Node)) return;
    tapped = false;
    hide();
    rest(TAP.erase + IDLE_REST);
  };

  const view = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) {
      rest(entered ? IDLE_RETURN : 0);
      entered = true;
      return;
    }
    clearTimeout(timer);
    tapped = false;
    hide();
  });
  const entrance = node.closest('.hero-pulse')?.getAnimations() ?? [];
  Promise.allSettled([document.fonts.ready, ...entrance.map((animation) => animation.finished)]).then(() => {
    if (!gone) view.observe(node);
  });

  node.addEventListener('pointerenter', enter);
  node.addEventListener('pointerleave', leave);
  document.addEventListener('pointerdown', tapAway);
  return {
    destroy() {
      node.removeEventListener('pointerenter', enter);
      node.removeEventListener('pointerleave', leave);
      document.removeEventListener('pointerdown', tapAway);
      gone = true;
      view.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      canvas.remove();
    }
  };
}
