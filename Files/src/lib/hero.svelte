<script lang="ts">
  import { onMount } from 'svelte';
  import SlideLink from './slide-link.svelte';
  import { follow } from './scroll-follow';

  // bio, as runs of plain and bold text. split into words below for the reading guide
  const bioSegments = [
    { text: 'Currently a Computer Science Major with Minors in Data Science and Communication Studies @ CSU Fullerton.'}
  ];

  // each word remembers whether a space follows it, so "DoorDash" + "!" stay joined
  const bioWords: { text: string; bold: boolean; spaceAfter: boolean }[] = [];
  for (const { text, bold } of bioSegments) {
    for (const part of text.split(/(\s+)/)) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        if (bioWords.length) bioWords[bioWords.length - 1].spaceAfter = true;
      } else {
        bioWords.push({ text: part, bold, spaceAfter: false });
      }
    }
  }

  // idle reading guide: a periwinkle highlight steps through the bio word by word at a relaxed
  // reading pace; each word fades back as the next lights up, leaving a soft trail (app.css).
  // pauses at the end before looping and only runs while the hero is on screen. it plays for
  // reduced motion too: it only changes color, nothing moves
  const WORD_MS = 230;
  const LOOP_PAUSE_MS = 2600;
  const START_DELAY_MS = 1600; // let the hero's entrance animation finish first

  let bioEl: HTMLParagraphElement;
  let readingIndex = -1;

  onMount(() => {
    let timer: ReturnType<typeof setTimeout>;
    let visible = true;

    const step = () => {
      if (!visible) return; // resumed by the observer
      readingIndex += 1;
      if (readingIndex >= bioWords.length) {
        readingIndex = -1;
        timer = setTimeout(step, LOOP_PAUSE_MS);
      } else {
        timer = setTimeout(step, WORD_MS);
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      const wasVisible = visible;
      visible = entry.isIntersecting;
      if (visible && !wasVisible) {
        clearTimeout(timer);
        timer = setTimeout(step, WORD_MS);
      }
    });
    observer.observe(bioEl);

    timer = setTimeout(step, START_DELAY_MS);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  });

  // roll up: the hero fills at least the whole screen, so the projects panel starts out of sight below it.
  // once the hero's bottom reaches the bottom of the screen it stays put (sticky), and the projects panel
  // scrolls up over it like a sheet, while the hero shrinks back a little underneath. once the
  // panel has covered it completely it's hidden, and it comes back when you scroll back up. desktop only
  // (lg+): on phones and tablets the hero scrolls away normally
  const SHRINK = 0.06; // how much smaller the hero is once fully covered

  function rollUnder(node: HTMLElement) {
    const layers = Array.from(node.children) as HTMLElement[];
    const desktop = window.matchMedia('(min-width: 1024px)');
    let frame = 0;
    let covered = -1;

    // the shrink eases after the scroll (scroll-follow.ts), so it glides to a stop when scrolling does
    const shrink = follow((p) => {
      const next = Math.round(p * 200) / 200;
      if (next === covered) return;
      covered = next;
      for (const layer of layers) {
        layer.style.scale = next ? String(1 - SHRINK * next) : '';
        layer.style.willChange = next && next < 1 ? 'scale' : '';
      }
    });

    const reset = () => {
      shrink.to(0, true);
      covered = -1;
      node.style.top = '';
      node.style.visibility = '';
      for (const layer of layers) {
        layer.style.scale = '';
        layer.style.willChange = '';
      }
    };

    const update = () => {
      frame = 0;
      if (!desktop.matches) return;
      const panel = document.getElementById('projects');
      if (!panel) return;
      // not innerHeight: that jumps on phones as their toolbar hides
      const vh = document.documentElement.clientHeight;
      // 0 while the panel is still below the screen, 1 once it has reached the top
      const p = Math.min(1, Math.max(0, 1 - panel.getBoundingClientRect().top / vh));
      // fully covered: hidden, so it can't show around or through anything further down the page. this
      // follows the scroll exactly (no easing), so it never shows a gap as the panel moves back down
      node.style.visibility = p >= 1 ? 'hidden' : '';
      shrink.to(p);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // sticks once its bottom meets the bottom of the screen
    // desktop: if the hero's content is taller than the screen, scale it down (to 75% at most) so all of it
    // shows at once
    const content = node.querySelector<HTMLElement>('.hero-clear-nav');
    const fit = () => {
      if (!content) return;
      content.style.zoom = '';
      if (!desktop.matches) return;
      const vh = document.documentElement.clientHeight;
      const tall = content.offsetHeight;
      if (tall > vh) content.style.zoom = String(Math.max(0.75, vh / tall));
    };

    const place = () => {
      fit();
      if (!desktop.matches) return reset();
      node.style.top = `${Math.min(0, document.documentElement.clientHeight - node.offsetHeight)}px`;
      onScroll();
    };

    place();
    const resizeObserver = new ResizeObserver(place);
    resizeObserver.observe(node);
    // the web fonts can change the content's height after it first lays out
    document.fonts?.ready.then(place);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', onScroll, { passive: true });
    return {
      destroy() {
        cancelAnimationFrame(frame);
        shrink.stop();
        resizeObserver.disconnect();
        window.removeEventListener('resize', place);
        window.removeEventListener('scroll', onScroll);
      }
    };
  }

  // portrait bob: floats up and down while hovered. done with the Web Animations API rather than a
  // CSS :hover animation so hover-out can glide back down from wherever the bob is instead of snapping
  let bobLayer: HTMLDivElement;
  let bob: Animation | undefined;

  function startBob() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    bob?.cancel();
    bob = bobLayer.animate(
      [
        { translate: '0 0', easing: 'ease-in-out' },
        { translate: '0 -6px', easing: 'ease-in-out' },
        { translate: '0 0' }
      ],
      { duration: 2400, iterations: Infinity }
    );
  }

  function stopBob() {
    if (!bob) return;
    const current = getComputedStyle(bobLayer).translate;
    bob.cancel();
    bob = bobLayer.animate([{ translate: current }, { translate: '0 0' }], {
      duration: 400,
      easing: 'ease-out'
    });
  }
</script>

<!-- hero -->
<!-- at least as tall as the screen (content centered), so projects is out of sight until you scroll; then
     projects rolls up over it (rollUnder) -->
<section
  id="about"
  use:rollUnder
  class="hero-roll relative z-20 flex lg:sticky min-h-[100svh] w-full flex-col justify-center"
  style="background-color: #ffffff;"
>
  <!-- lg: columns size to their content and the pair is centered so they sit closer together;
       xl+: back to the 3/5 + 2/5 split -->
  <div class="hero-clear-nav mx-auto flex w-full max-w-6xl flex-col-reverse items-center gap-10 px-4 pt-20 pb-14 sm:pt-24 sm:pb-20 lg:flex-row lg:justify-center lg:gap-10 lg:pt-28 xl:gap-16 xl:pt-24 xl:pb-16 2xl:max-w-7xl 2xl:gap-20">

    <!-- copy -->
    <div class="hero-pulse hero-pulse-delay-1 flex w-full flex-col items-center gap-6 text-center xl:gap-[1.625rem] lg:w-auto lg:max-w-[34rem] lg:items-start lg:text-left xl:w-3/5 xl:max-w-none">

      <span class="role-badge font-body text-base sm:text-lg xl:text-[1.1875rem] font-semibold tracking-wide text-[#1f1f1f]">
        <span class="role-badge-label">Product Designer & UI/UX Designer</span>
        <span class="role-badge-heart" aria-hidden="true">(˶ᵔ ᵕ ᵔ˶) ♡</span>
      </span>

      <h1 class="font-display text-4xl font-bold leading-[1.05] text-[#1f1f1f] sm:text-5xl md:text-6xl">
        <!-- mixed lettering: script capitals (and the "a"), rounded lowercase -->
        <span class="name-gradient text-[4.25rem] sm:text-[5rem] md:text-[6.75rem] xl:text-[7rem] 2xl:text-[8rem]" aria-label="Emily Tsai">
          <span class="name-script">E</span><span class="name-round">mily</span>
          <span class="name-tsai"><span class="name-script">T</span><span class="name-round">s</span><span class="name-script">a</span><span class="name-round">i</span></span>
        </span>
        <span class="mt-4 block font-body font-normal text-[1.375rem] leading-snug sm:text-[1.75rem] md:text-[2rem] xl:text-[2.0625rem] 2xl:text-[2.375rem]">
          <span class="text-[#1f1f1f]/60">Turning ideas into reality with</span>
          <br />
          <!-- layers (the design tools' layers panel) before "design" and </> after "code!", outside the underlined
               words. each has its own idle animation (app.css). the line is kept whole so an icon never wraps onto
               a line by itself -->
          <span class="whitespace-nowrap">
          <svg class="hero-word-icon hero-icon-design" viewBox="0 0 24 24" aria-hidden="true">
            <path class="layer-top" d="M12 3.5 21 8.5 12 13.5 3 8.5Z" />
            <path class="layer-mid" d="M3 12.8 12 17.8 21 12.8" />
            <path class="layer-low" d="M3 16.8 12 21.8 21 16.8" />
          </svg><!-- no space here: the icon's margin alone sets the gap
          --><span class="relative inline-block whitespace-nowrap font-display font-semibold">
            design & code
            <svg
              class="absolute -bottom-1 left-0 w-full overflow-visible"
              height="10"
              viewBox="0 0 200 10"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M2 7 C 50 2, 150 2, 198 7"
                stroke="#aebaff"
                stroke-width="6"
                fill="none"
                stroke-linecap="round"
                vector-effect="non-scaling-stroke"
              />
            </svg>
          </span><span class="font-display font-semibold">!</span><!--
          --><svg class="hero-word-icon hero-icon-code" viewBox="0 0 24 24" aria-hidden="true">
            <path class="code-left" d="m8 7-5 5 5 5" /><path class="code-right" d="m16 7 5 5-5 5" /><path class="code-slash" d="m13.5 4-3 16" />
          </svg>
          </span>
        </span>
      </h1>

      <!-- bio: each word is its own span so the idle reading guide can light it up (see script) -->
      <p
        class="max-w-xl px-2 py-4 font-body text-base leading-relaxed text-[#1f1f1f]/60 sm:text-lg xl:max-w-[39rem] xl:text-[1.1875rem]"
        bind:this={bioEl}
      >
        {#each bioWords as word, i}{#if word.bold}<b
              class="bio-word text-[#1f1f1f]"
              class:is-reading={i === readingIndex}>{word.text}</b
            >{:else}<span class="bio-word" class:is-reading={i === readingIndex}>{word.text}</span
            >{/if}{word.spaceAfter ? ' ' : ''}{/each}
      </p>

      <div class="mt-2 flex flex-wrap items-center justify-center gap-5 lg:justify-start">
        <!-- primary cta-->
        <SlideLink href="#projects" class="cta-sharp hero-cta" fill="#ffffff" onFill="#1f1f1f" style="font-weight: 500" icon="star">
          View My Work
        </SlideLink>

        <SlideLink
          href="/Emily_Tsai_Resume.pdf"
          target="_blank"
          rel="noopener noreferrer"
          class="cta-secondary hero-cta"
          fill="#1f1f1f"
          icon="external"
          onFill="#efeff2"
          style="font-weight: 500"
        >
          Resume
        </SlideLink>
      </div>
    </div>

    <!-- portrait -->
    <!-- lg: px-12 matches the blob's -inset-12 overhang so it's counted in the layout and isn't pushed off screen -->
    <div class="hero-pulse hero-pulse-delay-2 relative flex w-full shrink-0 items-center justify-center lg:w-auto lg:px-12 xl:w-2/5 xl:px-0">
      <div
        class="portrait group relative aspect-square w-72 sm:w-96 md:w-[26rem] lg:w-[22rem] xl:w-[27rem] 2xl:w-[30rem]"
        role="presentation"
        on:mouseenter={startBob}
        on:mouseleave={stopBob}
      >
      <!-- bobs all three layers together while hovered -->
      <div class="absolute inset-0" bind:this={bobLayer}>

        <!-- SVG shape + image container -->
        <svg
          class="absolute -inset-8 h-[calc(100%+4rem)] w-[calc(100%+4rem)] sm:-inset-10 sm:h-[calc(100%+5rem)] sm:w-[calc(100%+5rem)] md:-inset-12 md:h-[calc(100%+6rem)] md:w-[calc(100%+6rem)] transition duration-500 ease-out group-hover:scale-[1.03]"
          viewBox="0 0 500 500"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <!-- lighter gradient -->
            <linearGradient
              id="portraitGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop class="portrait-stop portrait-stop-1" offset="0%" stop-color="#b9ccff" />
              <stop class="portrait-stop portrait-stop-2" offset="48%" stop-color="#d3caf8" />
              <stop class="portrait-stop portrait-stop-3" offset="100%" stop-color="#f9ddeb" />
            </linearGradient>

            <!-- exact same shape used to crop the photo -->
            <clipPath id="portraitClip">
              <path
                d="
                  M 250 20
                  C 330 5, 425 35, 466 105
                  C 505 172, 481 262, 462 326
                  C 440 399, 386 465, 308 478
                  C 224 492, 133 474, 76 419
                  C 20 365, 18 280, 34 207
                  C 50 135, 82 76, 151 44
                  C 182 29, 216 25, 250 20
                  Z
                "
              />
            </clipPath>
          </defs>

          <!-- light gradient background -->
          <path
            fill="url(#portraitGradient)"
            d="
              M 250 20
              C 330 5, 425 35, 466 105
              C 505 172, 481 262, 462 326
              C 440 399, 386 465, 308 478
              C 224 492, 133 474, 76 419
              C 20 365, 18 280, 34 207
              C 50 135, 82 76, 151 44
              C 182 29, 216 25, 250 20
              Z
            "
          />
        </svg>

        <!-- photo clipped to the exact same shape -->
        <svg
          class="absolute -inset-8 h-[calc(100%+4rem)] w-[calc(100%+4rem)] sm:-inset-10 sm:h-[calc(100%+5rem)] sm:w-[calc(100%+5rem)] md:-inset-12 md:h-[calc(100%+6rem)] md:w-[calc(100%+6rem)] transition duration-500 ease-out group-hover:scale-[1.03]"
          viewBox="0 0 500 500"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <clipPath id="photoClip">
              <path
                d="
                  M 250 20
                  C 330 5, 425 35, 466 105
                  C 505 172, 481 262, 462 326
                  C 440 399, 386 465, 308 478
                  C 224 492, 133 474, 76 419
                  C 20 365, 18 280, 34 207
                  C 50 135, 82 76, 151 44
                  C 182 29, 216 25, 250 20
                  Z
                "
              />
            </clipPath>
          </defs>

<image
  href="/emi-hero.webp"
  x="12"
  y="34"
  width="480"
  height="480"
  preserveAspectRatio="xMidYMid slice"
  clip-path="url(#photoClip)"
/>
        </svg>

        <!-- stars layer: the exact same box as the blob and photo above (same insets at every size), so the
             stars' left/top/width percentages are shares of the image itself and they stay pinned to the same
             spot on it at any screen size or zoom. scales from the same center as the blob on hover, so the
             stars ride out with its edge instead of just growing in place (the bob already carries them via bobLayer) -->
        <div class="pointer-events-none absolute -inset-8 h-[calc(100%+4rem)] w-[calc(100%+4rem)] sm:-inset-10 sm:h-[calc(100%+5rem)] sm:w-[calc(100%+5rem)] md:-inset-12 md:h-[calc(100%+6rem)] md:w-[calc(100%+6rem)] transition duration-500 ease-out group-hover:scale-[1.03]">
          <!-- doodle star perched on the blob's top-left edge; spins once every 5s. the image's shape is used as a
               mask so it can be tinted the site's pink (.hero-star-1 in app.css) -->
          <span
            aria-hidden="true"
            class="hero-star hero-star-1 absolute left-[2.2%] top-[9.1%] block aspect-square w-[22.9%] select-none"
          ></span>
          <!-- smaller filled star tucked just below and left of it; same spin, 0.25s behind. tinted periwinkle the
               same way as the big one (.hero-star-2 in app.css) -->
          <span
            aria-hidden="true"
            class="hero-star hero-star-2 absolute left-[0.2%] top-[33.6%] block aspect-square w-[11.5%] select-none"
          ></span>
        </div>

      </div>
      </div>
    </div>
  </div>

</section>