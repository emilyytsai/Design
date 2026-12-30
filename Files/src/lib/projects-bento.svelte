<!-- projects: the first project is a wide card, then come two rows of two, then the games on one grey card. on
     phones the projects are a short row that swipes sideways. they grow to their full size as you scroll to them (scrollGrow), and the games' screenshots spin once like an odometer (scrollOdometer). the cards' colors: cardColor in case-studies.ts -->
<script lang="ts">
  import { caseStudies, cardColor, type CaseStudy } from './case-studies';
  import { tick } from 'svelte';
  import CaseStudyModal from './case-study-modal.svelte';
  import ProjectCaption from './project-caption.svelte';
  import { scrollAssemble } from './scroll-assemble';
  import { scrollFade } from './scroll-fade';
  import { scrollGrow } from './scroll-grow';
  import { videoPreview } from './video-preview';
  import { scrollOdometer } from './scroll-odometer';

  // the first project waits for the panel to fade. the games don't grow
  const grow = (node: HTMLElement, size: CaseStudy['size']) =>
    size === 'game' ? undefined : scrollGrow(node, { afterPanel: size === 'lead' });

  const products = caseStudies.filter((cs) => cs.size !== 'game');
  const games = caseStudies.filter((cs) => cs.size === 'game');

  // where each project's star sits: half off a different edge, like Experience's. the games don't have one
  const starSpots = [
    'top: -0.875rem; right: 14%; --tilt: 14deg',
    'bottom: -0.75rem; left: var(--star-left, 24%); --tilt: -16deg',
    'top: -1rem; left: 10%; --tilt: 20deg',
    'top: -1rem; right: 16%; --tilt: -10deg',
    'bottom: -0.875rem; right: 18%; --tilt: 12deg'
  ];

  let active: CaseStudy | null = null;
  let activeEl: HTMLElement | null = null;
  // true while the case study covers the grid; flips back as soon as closing starts so the other
  // cards drift back in while the expanded one shrinks into place
  let expanded = false;
  // springy return transition for the other cards, only for the moment they bounce back
  let returning = false;
  let returnTimer: ReturnType<typeof setTimeout>;

  function closeStart() {
    expanded = false;
    returning = true;
    clearTimeout(returnTimer);
    returnTimer = setTimeout(() => (returning = false), 1200);
  }

  function open(cs: CaseStudy, e: MouseEvent) {
    if (active) return;
    activeEl = e.currentTarget as HTMLElement;
    active = cs;
    returning = false;
    expanded = true;
  }

  async function closed() {
    const el = activeEl;
    // the expanding layer has landed exactly on the card: swap them in the same frame, no fade
    if (el) el.style.transition = 'none';
    active = null;
    activeEl = null;
    await tick();
    if (!el) return;
    void el.offsetWidth;
    el.style.transition = '';
    el.focus({ preventScroll: true });
  }

  // phone carousel in a narrow desktop window: a mouse can't swipe, so click-and-drag scrolls it instead.
  // a real drag swallows the click so it doesn't open a case study by accident. touch keeps the
  // browser's native swipe
  function dragScroll(node: HTMLElement) {
    let startX = 0;
    let startScroll = 0;
    let down = false;
    let dragged = false;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || node.scrollWidth <= node.clientWidth) return;
      down = true;
      dragged = false;
      startX = e.clientX;
      startScroll = node.scrollLeft;
    };

    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!dragged) {
        if (Math.abs(dx) < 5) return;
        dragged = true;
        node.classList.add('is-dragging');
        node.setPointerCapture(e.pointerId);
      }
      node.scrollLeft = startScroll - dx;
    };

    const onUp = () => {
      if (!down) return;
      down = false;
      node.classList.remove('is-dragging');
    };

    const onClick = (e: MouseEvent) => {
      if (!dragged) return;
      dragged = false;
      e.preventDefault();
      e.stopPropagation();
    };

    node.addEventListener('pointerdown', onDown);
    node.addEventListener('pointermove', onMove);
    node.addEventListener('pointerup', onUp);
    node.addEventListener('pointercancel', onUp);
    node.addEventListener('click', onClick, true);
    return {
      destroy() {
        node.removeEventListener('pointerdown', onDown);
        node.removeEventListener('pointermove', onMove);
        node.removeEventListener('pointerup', onUp);
        node.removeEventListener('pointercancel', onUp);
        node.removeEventListener('click', onClick, true);
      }
    };
  }
  function rowScrollbar(bar: HTMLElement) {
    const row = bar.nextElementSibling as HTMLElement;
    const thumb = bar.querySelector<HTMLElement>('.project-scrollbar-thumb')!;

    const THUMB = 0.3; // the thumb's length, as a share of the bar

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
</script>

{#snippet card(cs: CaseStudy, i: number)}
  <button
    type="button"
    use:grow={cs.size}
    on:click={(e) => open(cs, e)}
    class:is-source={active?.id === cs.id}
    class="bento-card project-{cs.size} text-left"
    style={`--card: ${cardColor(cs)}; --i: ${i}`}
  >
    <span class="project-content">
      <span class="project-shot" data-nav-dark={cs.darkShot ? '' : undefined}>
        <img src={cs.image} style:object-position={cs.videoPosition} alt="" loading="lazy" draggable="false" />
        {#if cs.video}
          <!-- svelte-ignore a11y-media-has-caption -->
          <video use:videoPreview={active !== null} data-backup={cs.backup} src={cs.video} style:object-position={cs.videoPosition} loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video>
        {/if}
      </span>
      <span class="project-caption"><ProjectCaption {cs} /></span>
    </span>
    {#if cs.size !== 'game'}
      <span class="deal-star" style={starSpots[i % starSpots.length]} aria-hidden="true">★</span>
    {/if}
  </button>
{/snippet}

<!-- a light grey panel that rolls up over the hero, then fades into the white page (scrollFade) -->
<section id="projects" use:scrollFade class="dark-panel panel-plum relative z-20 pb-10 pt-16 sm:pb-12 sm:pt-20">
  <div class="fade-in mx-auto max-w-2xl px-4 text-center">
    <span class="label-pink label-script inline-block text-[2.5rem] sm:text-[3rem]">Projects</span>
    <h4 use:scrollAssemble class="mt-3 font-display text-3xl font-semibold text-[#1f1f1f] sm:text-4xl md:text-5xl">
      Product design, end to end
    </h4>
    <p class="mt-3 font-body text-base text-[#1f1f1f]/60 sm:text-lg">View my case studies!</p>
  </div>

  <div use:rowScrollbar class="project-scrollbar" aria-hidden="true">
    <span class="project-scrollbar-track"><span class="project-scrollbar-thumb"></span></span>
  </div>
  <div use:dragScroll class="project-row project-group mt-9 sm:mt-12" class:is-expanded={expanded} class:is-returning={returning}>
    {#each products as cs, i (cs.id)}
      {@render card(cs, i)}
    {/each}
  </div>

  <!-- one grey card for all of the games -->
  <div class="games-card">
    <div class="fade-in flex flex-wrap items-baseline gap-x-8 gap-y-1">
      <h5 use:scrollAssemble class="font-display text-3xl font-semibold text-[#1f1f1f] sm:text-4xl">Games</h5>
      <p class="font-body text-base text-[#1f1f1f]/60 sm:text-lg">UI/UX work for Unity games!</p>
    </div>
    <div use:scrollOdometer class="project-group mt-5 grid grid-cols-2 gap-x-3 gap-y-6 sm:mt-7 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-4" class:is-expanded={expanded} class:is-returning={returning}>
      {#each games as cs, i (cs.id)}
        {@render card(cs, i)}
      {/each}
    </div>
  </div>
</section>

{#if active && activeEl}
  <CaseStudyModal cs={active} sourceEl={activeEl} on:closestart={closeStart} on:closed={closed} />
{/if}
