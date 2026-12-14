<!-- projects (bento grid) -->
<script lang="ts">
  import { caseStudies, type CaseStudy } from './case-studies';
  import { tick } from 'svelte';
  import CaseStudyModal from './case-study-modal.svelte';
  import { scrollAssemble } from './scroll-assemble';
  import { scrollLineup } from './scroll-lineup';

  // the color of each project's slice before the cards open up. any css color works. (on phones the slices
  // stand in a different order, grouped by the row they drop to)
  const sliceColors = [
    '#343b4b', // SonarPath
    '#0D0D0D', // FinLife
    '#e9d7e4', // emiroll
    '#b5b5b5', // HUG Atelier
    '#172857', // NodeBud
    '#1c7d5c', // Oddinary Farm
    '#D4ABD6', // Country Life Cafe
    '#5b96a1', // Wave Rave
    '#ab9fc6' // Out of This World Cafe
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

  // an odd number of standard cards leaves the last one alone in its row; stretch it to fill
  const standardCount = caseStudies.filter((cs) => cs.size === 'standard').length;
  const lastId = caseStudies[caseStudies.length - 1].id;
  const isOrphan = (cs: CaseStudy) => standardCount % 2 === 1 && cs.id === lastId && cs.size === 'standard';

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
</script>

<section id="projects" class="dark-panel relative z-20 pb-24 pt-16 sm:pb-32 sm:pt-20" data-nav-dark>
  <!-- the cards start lined up in a row as slices of color, and scrolling turns them into the grid (scrollLineup) -->
  <div use:scrollLineup>
  <div class="mx-auto w-full max-w-6xl px-4">

    <div class="fade-in mx-auto max-w-2xl text-center">
      <span class="label-gradient-center label-script inline-block text-[2.5rem] sm:text-[3rem]">Projects</span>
      <h4 use:scrollAssemble class="mt-3 font-display text-3xl font-semibold text-[#f4ebf2] sm:text-4xl md:text-5xl">
        Product design, end to end
      </h4>
      <p class="mt-3 font-body text-base text-[#f4ebf2]/60 sm:text-lg">
        A few case studies from problem to shipped product & the UI/UX work that supports them!
      </p>
    </div>

    <!-- phones: two rows that swipe sideways instead of a long stack, columns sized so the next pair peeks in from the edge -->
    <div use:dragScroll class:is-expanded={expanded} class:is-returning={returning} class="bento-scroller mt-12 grid gap-5 max-sm:-mx-4 max-sm:auto-cols-[82%] max-sm:grid-flow-col max-sm:grid-rows-2 max-sm:gap-3 max-sm:overflow-x-auto max-sm:px-4 max-sm:py-3 max-sm:mt-9 max-sm:-mb-3 sm:grid-flow-row-dense sm:grid-cols-2 lg:auto-rows-[240px] lg:grid-cols-4">
      {#each caseStudies as cs, i (cs.id)}
        <button
          type="button"
          on:click={(e) => open(cs, e)}
          class:is-source={active?.id === cs.id}
          class="bento-card group aspect-[4/3] text-left sm:aspect-[16/10] lg:aspect-auto {cs.size === 'featured' ? 'sm:col-span-2 lg:col-span-2 lg:row-span-2' : isOrphan(cs) ? 'sm:col-span-2 lg:col-span-4 lg:row-span-1' : 'lg:col-span-2 lg:row-span-1'}"
          style={`--pq-accent: ${cs.accent}; --slice: ${sliceColors[i] ?? cs.accent}; --i: ${i}`}
        >
          <div class="bento-card-clip relative h-full w-full">
            <img src={cs.image} alt={cs.title} class="bento-card-img absolute inset-0 h-full w-full object-cover" loading="lazy" draggable="false" />
            <div class="bento-card-scrim-light absolute"></div>

            <div class="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-5 sm:p-6">
              <div class="flex flex-wrap gap-1.5">
                {#each cs.tags.slice(0, cs.size === 'featured' ? 5 : 3) as tag}
                  <span class="tech-tag !text-[0.68rem]">{tag}</span>
                {/each}
              </div>

              <p class="font-display text-xl font-bold text-[#f4ebf2] sm:text-2xl">{cs.title}</p>
              <p class="font-body text-sm text-[#f4ebf2]/75 sm:text-base">{cs.tagline}</p>

              <!-- the star does one spin when the card is hovered -->
              <span class="mt-2 inline-flex w-fit items-center gap-1.5 font-body text-sm font-semibold text-[#f4ebf2]">
                View case study <span class="case-star" aria-hidden="true">★</span>
              </span>
            </div>
          </div>
        </button>
      {/each}
    </div>
  </div>
  </div>
</section>

{#if active && activeEl}
  <CaseStudyModal cs={active} sourceEl={activeEl} on:closestart={closeStart} on:closed={closed} />
{/if}
