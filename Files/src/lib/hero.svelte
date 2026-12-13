<script lang="ts">
  import { onMount } from 'svelte';
  import SlideLink from './slide-link.svelte';

  // bio, as runs of plain and bold text. split into words below for the reading guide
  const bioSegments = [
    { text: 'Currently a ', bold: false },
    { text: 'Computer Science', bold: true },
    { text: ' major with minors in ', bold: false },
    { text: 'Data Science', bold: true },
    { text: ' and ', bold: false },
    { text: 'Communication Studies', bold: true },
    {
      text: ' at CSU Fullerton. I am the', bold:false },
    { text: ' President', bold:true},
    { text: ' of', bold:false}, 
    { text: ' VGDC', bold:true },
    { text: ' (Video Game Development Club) and also an', bold: false},
    { text: ' Event Specialist Campus Launcher', bold: true },
    { text: ' at ', bold: false },
    { text: 'DoorDash', bold: true },
    { text: '! ♡', bold: false }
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
<section
  id="home"
  class="relative z-20 w-full"
  style="background-color: #ffffff;"
>
  <!-- lg: columns size to their content and the pair is centered so they sit closer together;
       xl+: back to the 3/5 + 2/5 split -->
  <div class="hero-clear-nav mx-auto flex w-full max-w-6xl flex-col-reverse items-center gap-10 px-4 pt-20 pb-14 sm:pt-24 sm:pb-20 lg:flex-row lg:justify-center lg:gap-10 lg:pt-28 xl:gap-16">

    <!-- copy -->
    <div class="hero-pulse hero-pulse-delay-1 flex w-full flex-col items-center gap-6 text-center lg:w-auto lg:max-w-[34rem] lg:items-start lg:text-left xl:w-3/5 xl:max-w-none">

      <span class="role-badge font-body text-base sm:text-lg font-semibold tracking-wide text-[#1f1f1f]">
        <span class="role-badge-label">Product Designer & UI/UX Designer</span>
        <span class="role-badge-heart" aria-hidden="true">(˶ᵔ ᵕ ᵔ˶) ♡</span>
      </span>

      <h1 class="font-display text-4xl font-bold leading-[1.05] text-[#1f1f1f] sm:text-5xl md:text-6xl">
        <!-- mixed lettering: script capitals (and the "a"), rounded lowercase -->
        <span class="name-gradient text-[4.25rem] sm:text-[5rem] md:text-[6.75rem]" aria-label="Emily Tsai">
          <span class="name-script">E</span><span class="name-round">mily</span>
          <span class="name-tsai"><span class="name-script">T</span><span class="name-round">s</span><span class="name-script">a</span><span class="name-round">i</span></span>
        </span>
        <span class="mt-4 block font-body font-normal text-[1.375rem] leading-snug sm:text-[1.75rem] md:text-[2rem]">
          <span class="text-[#1f1f1f]/60">Turning ideas into reality with</span>
          <br />
          <span class="relative inline-block whitespace-nowrap font-display font-semibold">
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
          </span><span class="font-display font-semibold">!</span>
        </span>
      </h1>

      <!-- bio: each word is its own span so the idle reading guide can light it up (see script) -->
      <p
        class="max-w-xl px-2 py-4 font-body text-base leading-relaxed text-[#1f1f1f]/60 sm:text-lg"
        bind:this={bioEl}
      >
        {#each bioWords as word, i}{#if word.bold}<b
              class="bio-word text-[#1f1f1f]"
              class:is-reading={i === readingIndex}>{word.text}</b
            >{:else}<span class="bio-word" class:is-reading={i === readingIndex}>{word.text}</span
            >{/if}{word.spaceAfter ? ' ' : ''}{/each}
      </p>

      <div class="mt-2 flex flex-wrap items-center justify-center gap-5 lg:justify-start">
        <!-- slide hover: View My Work fills white, Resume fills dark -->
        <SlideLink href="#projects" class="cta-sharp" fill="#ffffff" onFill="#1f1f1f" style="font-weight: 500">
          View My Work
        </SlideLink>

        <SlideLink
          href="/Emily_Tsai_Resume.pdf"
          target="_blank"
          rel="noopener noreferrer"
          class="cta-sharp-outline"
          fill="#1f1f1f"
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
        class="portrait group relative aspect-square w-72 sm:w-96 md:w-[26rem] lg:w-[22rem] xl:w-[26rem]"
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
              <stop class="portrait-stop portrait-stop-1" offset="0%" stop-color="#b5c1ff" />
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

        <!-- subtle outline -->
        <svg
          class="absolute -inset-8 h-[calc(100%+4rem)] w-[calc(100%+4rem)] sm:-inset-10 sm:h-[calc(100%+5rem)] sm:w-[calc(100%+5rem)] md:-inset-12 md:h-[calc(100%+6rem)] md:w-[calc(100%+6rem)] transition duration-500 ease-out group-hover:scale-[1.03]"
          viewBox="0 0 500 500"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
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
            fill="none"
            stroke="#1f1f1f"
            class="stroke-[2.25] sm:stroke-[2.5]"
            vector-effect="non-scaling-stroke"
          />
        </svg>

        <!-- stars layer: scales from the same center as the blob on hover, so the stars ride out with
             its edge instead of just growing in place (the bob already carries them via bobLayer) -->
        <div class="pointer-events-none absolute inset-0 transition duration-500 ease-out group-hover:scale-[1.03]">
          <!-- doodle star perched on the blob's top-left edge; spins once every 5s -->
          <img
            src="/star3.png"
            alt=""
            aria-hidden="true"
            class="hero-star hero-star-1 absolute left-[-8%] top-[0%] w-[28%] select-none"
          />
          <!-- smaller filled star tucked just below and left of it; same spin, 0.25s behind -->
          <img
            src="/star2.png"
            alt=""
            aria-hidden="true"
            class="hero-star hero-star-2 absolute left-[-11%] top-[30%] w-[14%] opacity-50 select-none"
          />
        </div>

      </div>
      </div>
    </div>
  </div>

</section>