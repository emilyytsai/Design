<!-- case study: the clicked bento card grows from its spot in the grid into a full-screen page,
     then its image settles into a header while the write-up slides up underneath. closing runs it backwards -->
<script lang="ts">
  import { onMount, onDestroy, createEventDispatcher, tick } from 'svelte';
  import { cardColor, type CaseStudy } from './case-studies';
  import { previewStill } from './video-preview';
  import SlideLink from './slide-link.svelte';
  import ProjectCaption from './project-caption.svelte';
  import { EASE_OUT, SPRING, POP, GLIDE, prefersReducedMotion, rectStyle, frame, viewportBox, stop, settle, squish } from './expand-motion';

  export let cs: CaseStudy;

  // the title links to the first link (demo, github, etc)
  $: titleLink =
    cs.links.find((l) => l.label.toLowerCase().startsWith('demo')) ??
    cs.links.find((l) => l.label.toLowerCase() === 'github') ??
    cs.links[0];

  // the bento card this opened from: where the expansion starts and where closing lands
  export let sourceEl: HTMLElement;

  const dispatch = createEventDispatcher<{ closestart: void; closed: void }>();

  let shell: HTMLDivElement;
  let scroller: HTMLDivElement;
  let hero: HTMLDivElement;
  let shot: HTMLDivElement;
  let scrim: HTMLDivElement;
  let caption: HTMLDivElement;
  let closeBtn: HTMLButtonElement;

  let phase: 'expanding' | 'open' | 'closing' = 'expanding';
  let closing = false;
  let showClose = false;
  let backdropOn = true;

  const reduced = prefersReducedMotion();
  const ms = (n: number) => (reduced ? 0 : n);
  const PANEL_RADIUS = '2rem';
  const PANEL_MAX = 1080;

  const isGame = cs.size === 'game';
  const originEl = isGame ? sourceEl.querySelector<HTMLElement>('.project-shot')! : sourceEl;
  const start = originEl.getBoundingClientRect();

  // where the screenshot and the text sit inside the card
  const SHOT_RADIUS = '1rem'; // same as .project-shot in app.css
  const RADIUS = isGame ? SHOT_RADIUS : '1.5rem'; // same as .bento-card
  const within = (selector: string) => {
    const card = originEl.getBoundingClientRect();
    const r = sourceEl.querySelector(selector)!.getBoundingClientRect();
    return { top: r.top - card.top, left: r.left - card.left, width: r.width, height: r.height };
  };
  // the header picks up exactly what the card was showing, so nothing jumps
  const still = previewStill(sourceEl.querySelector('.project-shot')!, cs.image);
  const startShot = within('.project-shot');
  const startCaption = within('.project-caption');
  // under 1 while the first project's card hasn't grown to full size yet (scroll-grow.ts). its text is that much smaller
  const cardScale = start.width / originEl.offsetWidth;
  const FULL_SHOT = { top: '0px', left: '0px', width: '100%', height: '100%', borderRadius: '0px' };
  const startColor = isGame ? '#1f1f1f' : cardColor(cs);

  // the open panel: a big rounded card floating over the dimmed page, not edge to edge.
  // keep in sync with .cs-shell.is-docked in app.css, which takes over once it's open
  const panel = () => {
    const { vw, vh, margin: m } = viewportBox();
    const left = Math.max(m, (vw - PANEL_MAX) / 2);
    return { top: m, left, width: vw - left * 2, height: vh - m * 2 };
  };

  function fadeEls(selector: string, to: 0 | 1, duration: number, delay = 0, y = 0) {
    const els = Array.from(shell.querySelectorAll<HTMLElement>(selector));
    return Promise.all(
      els.map((el, i) => {
        if (to) {
          stop(el);
          el.style.transform = `translateY(${y}px)`;
        }
        return settle(el, { opacity: String(to), transform: `translateY(${to ? 0 : y}px)` }, {
          duration: ms(duration),
          delay: ms(delay + i * 40),
          easing: to ? POP : EASE_OUT
        });
      })
    );
  }

  // scroll the write-up back to the top over `duration`, easing out like GLIDE
  function scrollToTop(duration: number) {
    const from = scroller.scrollTop;
    if (!from) return;
    if (!duration) {
      scroller.scrollTop = 0;
      return;
    }
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / duration);
      scroller.scrollTop = from * Math.pow(1 - t, 4);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // one continuous motion: the card springs open into the panel while, at the same time, its image
  // eases to header height and the write-up fades up underneath into the space the panel opens up
  async function expand() {
    const DURATION = ms(640);

    // header: from the card's height straight to its settled height, on the same curve as the panel
    hero.classList.add('is-settled');
    const headerHeight = hero.offsetHeight;
    hero.style.height = `${start.height}px`;

    const grown = settle(shell, { ...frame(panel(), PANEL_RADIUS), backgroundColor: '#1f1f1f' }, { duration: DURATION, easing: SPRING });
    settle(hero, { height: `${headerHeight}px` }, { duration: DURATION, easing: SPRING });
    // the card's color darkens into the panel while the screenshot grows out of its frame to fill the header
    if (!isGame) settle(shot, FULL_SHOT, { duration: DURATION, easing: GLIDE });
    settle(scrim, { opacity: '1' }, { duration: DURATION, easing: GLIDE });
    // a little squish as it's pressed, then it springs open
    if (!reduced) squish(shell);

    fadeEls('[data-card-text]', 0, 140);
    fadeEls('[data-hero-text]', 1, 420, DURATION * 0.3, 18);
    fadeEls('[data-body]', 1, 480, DURATION * 0.4, 36);
    // the close button arrives as the panel lands
    setTimeout(() => !closing && (showClose = true), DURATION * 0.6);

    if (!(await grown) || closing) return;
    // hand sizes back to css so window resizes keep the panel and header in place
    Object.assign(shell.style, { top: '', left: '', width: '', height: '', borderRadius: '' });
    shell.classList.add('is-docked');
    stop(hero);
    hero.style.height = '';
    phase = 'open';
    closeBtn?.focus({ preventScroll: true });
  }

  async function close() {
    if (closing) return;
    closing = true;
    phase = 'closing';

    // one continuous motion: the panel glides back into its card while, at the same time, the
    // write-up fades, the header grows back to fill the card, and the page scrolls back to the top
    const DURATION = ms(620);
    const end = originEl.getBoundingClientRect(); // measured now, in case the page moved

    // switch the panel from css placement back to pixels so it can animate from where it is
    if (shell.classList.contains('is-docked')) {
      const r = shell.getBoundingClientRect();
      shell.classList.remove('is-docked');
      Object.assign(shell.style, frame(r, PANEL_RADIUS));
    }

    dispatch('closestart'); // the rest of the grid bounces back in alongside
    backdropOn = false;
    fadeEls('[data-body]', 0, 180);
    fadeEls('[data-hero-text]', 0, 180);
    fadeEls('[data-card-text]', 1, 260, DURATION * 0.5);

    // header: from its current height to the card's height, on the same curve as the panel
    stop(hero);
    hero.style.height = `${hero.offsetHeight}px`;
    hero.classList.remove('is-settled');
    settle(hero, { height: `${end.height}px` }, { duration: DURATION, easing: GLIDE });
    scrollToTop(DURATION);
    // the screenshot goes back into its frame, and the panel back to the card's color
    if (!isGame) Object.assign(caption.style, frame(within('.project-caption'), '0px'));
    if (!isGame) settle(shot, frame(within('.project-shot'), SHOT_RADIUS), { duration: DURATION, easing: GLIDE });
    settle(scrim, { opacity: '0' }, { duration: DURATION * 0.6, easing: GLIDE });

    await settle(shell, { ...frame(end, RADIUS), backgroundColor: startColor }, { duration: DURATION, easing: GLIDE });
    dispatch('closed');
  }

  function onKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') close();
  }

  // keeps the page still behind the case study. it's set on <html>, since on <body> it didn't stop the page
  // and would undo position: sticky, moving the cards. the gutter keeps the scrollbar's space, so nothing shifts
  const lockPage = (on: boolean) => {
    if (on) document.documentElement.style.setProperty('--vw', `${window.innerWidth / 100}px`);
    else document.documentElement.style.removeProperty('--vw');
    document.documentElement.style.overflow = on ? 'hidden' : '';
    document.documentElement.style.scrollbarGutter = on ? 'stable' : '';
  };
  onMount(() => {
    lockPage(true);
    window.addEventListener('keydown', onKeydown);
    tick().then(expand);
  });

  onDestroy(() => {
    if (typeof document === 'undefined') return;
    lockPage(false);
    window.removeEventListener('keydown', onKeydown);
  });

  const sections = (c: CaseStudy) => [
    { label: '01 · Problem Statement', body: c.problem, list: null },
    { label: '02 · User Research & Pain Points', body: null, list: c.research },
    { label: '03 · Iteration & Prototyping', body: null, list: c.iteration },
    { label: '04 · Final Solution & Impact', body: c.solution, list: c.impact }
  ];
</script>

<!-- clicking/tapping the dimmed area around the open case study closes it (keyboard users have Esc
     and the close button, so the backdrop itself stays out of the tab order) -->
<div
  class="cs-backdrop"
  class:is-visible={backdropOn}
  class:is-clickable={phase === 'open'}
  aria-hidden="true"
  on:click={() => phase === 'open' && close()}
></div>

<div
  bind:this={shell}
  class="cs-shell"
  style={rectStyle(start) + `border-radius:${RADIUS};background-color:${startColor};--cs-color:${cardColor(cs)};--cs-accent:${cs.accent};--pq-accent:${cs.accent};--cs-ink:color-mix(in srgb, ${cs.accent} 55%, #ffffff)`}
  role="dialog"
  aria-modal="true"
  aria-label={cs.title}
  tabindex="-1"
>
  <div bind:this={scroller} class="cs-scroll" class:is-locked={phase === 'expanding' || phase === 'closing'}>
    <!-- header: starts out as the card itself, then settles to a header -->
    <div bind:this={hero} class="cs-hero">
      <div bind:this={shot} class="absolute overflow-hidden" style={isGame ? 'inset:0' : rectStyle(startShot) + `border-radius:${SHOT_RADIUS}`}>
        <img src={still.src} alt={cs.title} class="h-full w-full object-cover" style:object-position={still.position} draggable="false" />
        <div bind:this={scrim} class="bento-card-scrim-light absolute opacity-0"></div>
      </div>

      <!-- the card's own text, so the first frames match the grid exactly -->
      {#if !isGame}
      <div
        bind:this={caption}
        data-card-text
        class="cs-card-text project-{cs.size} absolute"
        style={rectStyle(startCaption)}
        aria-hidden="true"
      >
        <div class="project-caption" style={`width:${100 / cardScale}%;height:${100 / cardScale}%;scale:${cardScale};transform-origin:0 0`}><ProjectCaption {cs} /></div>
      </div>
      {/if}

      <div class="absolute inset-x-0 bottom-0">
        <div class="mx-auto w-full max-w-3xl px-5 pb-8 sm:px-8 sm:pb-12">
          <p data-hero-text class="cs-reveal font-body text-xs font-bold uppercase tracking-[0.2em]" style="color: var(--cs-ink);">Case study</p>
          <p data-hero-text class="cs-reveal mt-2 font-display text-3xl font-bold text-[#f4ebf2] sm:text-5xl">
            {#if titleLink}
              <a href={titleLink.href} target="_blank" rel="noopener noreferrer" class="cs-title-link" title="Open {titleLink.label}">
                {cs.title}
              </a>
            {:else}
              {cs.title}
            {/if}
          </p>
          <p data-hero-text class="cs-reveal mt-2 font-body text-base text-[#f4ebf2]/75 sm:text-lg">{cs.tagline}</p>
          {#if cs.links.length}
            <div data-hero-text class="cs-reveal btn-row !justify-start mt-5">
              <!-- the first link (usually the live demo) is the filled primary; the rest stay outlined -->
              {#each cs.links as link, i}
                <SlideLink
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="pill-btn cs-link {i === 0 ? 'cs-link-primary' : ''}"
                  icon="external"
                  style="border-color: {cs.accent}{i === 0 ? '' : '99'};"
                  fill={i === 0 ? '#ffffff' : cardColor(cs)}
                  onFill="#1f1f1f"
                >
                  {link.label}
                </SlideLink>
              {/each}
            </div>
          {/if}
        </div>
      </div>
    </div>

    <div class="mx-auto w-full max-w-3xl space-y-8 px-5 py-8 sm:px-8 sm:py-12">
      <div data-body class="cs-reveal">
        {#each cs.tags as tag}
          <span class="tech-tag mb-1.5 mr-1.5 inline-block">{tag}</span>
        {/each}
      </div>

      {#each sections(cs) as section}
        <div data-body class="cs-reveal flex gap-4">
          <div class="case-step-dot mt-1">{section.label.slice(0, 2)}</div>
          <div class="flex-1 space-y-2">
            <p class="case-section-label">{section.label.slice(5)}</p>
            {#if section.body}
              <p class="font-body text-sm leading-relaxed text-[#f4ebf2]/80 sm:text-base">{section.body}</p>
            {/if}
            {#if section.list?.length}
              <ul class="space-y-1.5">
                {#each section.list as item}
                  <li class="flex gap-2 font-body text-sm leading-relaxed text-[#f4ebf2]/80 sm:text-base">
                    <span class="mt-2 h-1 w-1 shrink-0 rounded-full" style="background: var(--cs-accent);"></span>
                    {item}
                  </li>
                {/each}
              </ul>
            {/if}
          </div>
        </div>
      {/each}
    </div>
  </div>

  <button
    bind:this={closeBtn}
    type="button"
    on:click={close}
    aria-label="Close case study"
    class="cs-close absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-[#1f1f1f]/70 text-xl text-[#f4ebf2] backdrop-blur-md sm:right-6 sm:top-6"
    class:is-visible={showClose && phase !== 'closing'}
  >
    <!-- drawn x instead of the &times; glyph, which sits low in the circle because of the font -->
    <svg viewBox="0 0 14 14" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" /></svg>
  </button>
</div>
