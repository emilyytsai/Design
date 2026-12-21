<script lang="ts">
  import { onMount } from 'svelte';
  import { slide } from 'svelte/transition';
  import { fade } from 'svelte/transition';
  // import { backOut, cubicIn } from 'svelte/easing'; // peeking cat (disabled)
  import Hero from '$lib/hero.svelte';
  import { page } from '$app/stores';
  import ProjectsBento from '$lib/projects-bento.svelte';
  import Contact from '$lib/contact.svelte';
  import { scrollHold } from '$lib/scroll-hold';
  import { lineupFinishY } from '$lib/scroll-lineup';
  import Extra from '$lib/extra.svelte';
  import Marquee from '$lib/marquee.svelte';
  import Gallery from '$lib/gallery.svelte';
  import Experience from '$lib/experience.svelte';

  // let showIntro = true;
  let mobileMenuOpen = false;

  // setTimeout(() => {
  //   showIntro = false;
  // }, 2000);

  // in-page links (#about, #projects, ...: the side nav, mobile menu, "Emi", View My Work) glide to
  // their section with a quick eased scroll instead of jumping. it takes longer for longer trips but
  // stays snappy (0.45s to 0.9s). it glides even with reduced motion turned on.
  // links to projects (View My Work, the nav) instead scroll on to where its cards have finished becoming the
  // grid, in two easy legs so both effects can be seen: first the projects panel rolls up over the hero
  // (ROLL_MS), then the cards turn into the grid (0.9s to 1.8s, by distance)
  const ROLL_MS = 800;
  onMount(() => {
    let frame = 0;
    const cancel = () => cancelAnimationFrame(frame);
    const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);
    // gentle in and out (sine), so the middle of a leg never rushes past what it's showing
    const easeInOut = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

    // scrolls through each leg in turn: to y, over ms, with its easing
    type Leg = { y: number; ms: number; ease: (t: number) => number };
    const glide = (legs: Leg[]) => {
      cancel();
      const next = () => {
        const leg = legs.shift();
        if (!leg) return;
        const startY = window.scrollY;
        const distance = leg.y - startY;
        const startTime = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - startTime) / leg.ms);
          window.scrollTo(0, startY + distance * leg.ease(t));
          if (t < 1) frame = requestAnimationFrame(step);
          else next();
        };
        frame = requestAnimationFrame(step);
      };
      next();
    };

    const glideTo = (targetY: number) =>
      glide([{ y: targetY, ms: Math.min(900, Math.max(450, Math.abs(targetY - window.scrollY) * 0.25)), ease: easeOut }]);

    // to the finished project grid: the roll-up first (if the panel hasn't reached the top yet), then the cards
    const playTo = (panelY: number, finishY: number) => {
      const legs: Leg[] = [];
      let from = window.scrollY;
      if (from < panelY - 2) {
        legs.push({ y: panelY, ms: ROLL_MS, ease: easeInOut });
        from = panelY;
      }
      legs.push({ y: finishY, ms: Math.min(1800, Math.max(900, Math.abs(finishY - from) * 0.75)), ease: easeInOut });
      glide(legs);
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      const id = link?.getAttribute('href')?.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      e.preventDefault();
      history.pushState(null, '', `#${id}`);
      let y = id === 'about' ? 0 : target.getBoundingClientRect().top + window.scrollY;
      const finish = id === 'projects' && target.firstElementChild ? lineupFinishY(target.firstElementChild) : null;
      if (finish !== null) playTo(y, finish);
      // projects without the roll-up (below lg): still a slow, gentle glide rather than the quick one
      else if (id === 'projects') glide([{ y, ms: Math.min(1600, Math.max(1000, Math.abs(y - window.scrollY) * 0.9)), ease: easeInOut }]);
      else glideTo(y);
    };

    // a wheel/touch/key from the person stops the glide so it never fights them
    const interrupt = () => cancel();
    document.addEventListener('click', onClick);
    window.addEventListener('wheel', interrupt, { passive: true });
    window.addEventListener('touchstart', interrupt, { passive: true });
    window.addEventListener('keydown', interrupt);
    return () => {
      cancel();
      document.removeEventListener('click', onClick);
      window.removeEventListener('wheel', interrupt);
      window.removeEventListener('touchstart', interrupt);
      window.removeEventListener('keydown', interrupt);
    };
  });

  function toggleMenu() {
    mobileMenuOpen = !mobileMenuOpen;
  }

  /* peeking cat: disabled for now (too distracting). to bring it back, uncomment this block, the one
     after matchFaces, the easing import above, and the markup at the bottom of the file

  // peeking cat: stays up for 10s (or until hovered), then returns 10s after it leaves
  type CatSide = 'bottom' | 'left' | 'right';
  let catUp = false;
  let catStartled = false;
  let catSide: CatSide = 'bottom';
  let catOffset = 80;
  let catTimer: ReturnType<typeof setTimeout>;

  // never the same side twice in a row, and a random spot along that edge
  function pickCatSpot() {
    const sides = (['bottom', 'left', 'right'] as CatSide[]).filter((s) => s !== catSide);
    catSide = sides[Math.floor(Math.random() * sides.length)];
    catOffset = catSide === 'bottom' ? 10 + Math.random() * 70 : 20 + Math.random() * 50;
  }

  // slides the cat in/out from its edge by its own size, so it starts fully off screen
  function peek(_node: Element, { side, duration, easing }: { side: CatSide; duration: number; easing: (t: number) => number }) {
    const axis = side === 'bottom' ? 'Y' : 'X';
    const sign = side === 'left' ? -1 : 1;
    return { duration, easing, css: (t: number) => `transform: translate${axis}(${(1 - t) * 110 * sign}%)` };
  }

  function showCat() {
    pickCatSpot();
    catStartled = false;
    catUp = true;
    catTimer = setTimeout(hideCat, 10000);
  }

  function hideCat() {
    if (!catUp) return;
    catUp = false;
    clearTimeout(catTimer);
    catTimer = setTimeout(showCat, 10000);
  }

  // side cats: the face is laid out sideways, then the tab is sized to its turned footprint. measured
  // instead of using vertical writing-mode, since iOS's fallback fonts for these glyphs overflowed the tab
  function turnSideways(node: HTMLElement, side: CatSide) {
    const glyphs = node.firstElementChild as HTMLElement;
    const fit = () => {
      if (side === 'bottom') {
        node.style.width = node.style.height = '';
        return;
      }
      node.style.width = `${glyphs.offsetHeight}px`;
      node.style.height = `${glyphs.offsetWidth}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
    return { update(next: CatSide) { side = next; fit(); } };
  }
  */

  // intro: scale the second face to the first face's width, whatever font the device draws them with
  //function matchFaces(node: HTMLElement) {
    //const [first, last] = node.children as unknown as [HTMLElement, HTMLElement];
    //const fit = () => {
      //if (last.offsetWidth) last.style.transform = `scale(${first.offsetWidth / last.offsetWidth})`;
    //};
    //fit();
    //document.fonts?.ready.then(fit);
  //}

  /* peeking cat (disabled)
  // hover/tap: pop a "!!" over the cat, then duck away a beat later so it's seen
  function startleCat() {
    if (!catUp || catStartled) return;
    catStartled = true;
    clearTimeout(catTimer);
    catTimer = setTimeout(hideCat, 450);
  }

  onMount(() => {
    // wait for the intro screen to finish
    catTimer = setTimeout(showCat, 3000);
    return () => clearTimeout(catTimer);
  });
  */

  onMount(() => {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        } else {
          entry.target.classList.remove('visible');
        }
      });
    },
    { threshold: 0.03, rootMargin: '0px 0px -15px 0px' }
  );

  //separate observer for tall sections like gallery so that it fires before entering viewport
  const earlyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        } else {
          entry.target.classList.remove('visible');
        }
      });
    },
    { threshold: 0, rootMargin: '300px 0px 0px 0px' }
  );

  document.querySelectorAll('.fade-in, .fade-in-x').forEach((el) => observer.observe(el));
  document.querySelectorAll('.fade-in2').forEach((el) => earlyObserver.observe(el));

  return () => {
    observer.disconnect();
    earlyObserver.disconnect();
  };
});

  // touch screens: tapping one of the contact panel's corner stars spins it, like hovering does (app.css)
  function tapSpin(node: HTMLElement) {
    const spin = () => {
      const star = node.firstElementChild;
      if (!star || star.getAnimations().length || window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      const tilt = parseFloat(getComputedStyle(star).rotate) || 0;
      star.animate({ rotate: [`${tilt}deg`, `${tilt + 360}deg`] }, { duration: 900, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' });
    };
    node.addEventListener('click', spin);
    return { destroy: () => node.removeEventListener('click', spin) };
  }

  // side nav: collapses to dashes once scrolled, marks the section in view, and flips its text color
  // to stay readable over the white page and the floating dark panels (projects, contact)
  const navLinks = [
    { id: 'about', label: 'About' },
    { id: 'projects', label: 'Projects' },
    { id: 'experience', label: 'Experience' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'extra', label: 'Extra' },
    { id: 'contact', label: 'Contact' }
  ];

  let navCollapsed = false;
  let navOnDark = false;
  let activeSection = 'about';

  // side nav hover/open state, mirrored onto its light copy (which ignores the pointer)
  let sideNavEl: HTMLElement;
  let navOpen = false;
  let hoveredLink: string | null = null;
  // clips the light copy to the part of the nav a dark panel is behind; hidden entirely by default
  let lightClip = 'inset(100%)';

  function updateLightClip() {
    if (!sideNavEl || window.innerWidth < 1280) return;
    const n = sideNavEl.getBoundingClientRect();
    let clip = 'inset(100%)';
    for (const panel of Array.from(document.querySelectorAll<HTMLElement>('[data-nav-dark]'))) {
      const p = panel.getBoundingClientRect();
      if (p.bottom <= n.top || p.top >= n.bottom || p.right <= n.left || p.left >= n.right) continue;
      const top = Math.max(0, p.top - n.top);
      const left = Math.max(0, p.left - n.left);
      const bottom = Math.max(0, n.bottom - p.bottom);
      const right = Math.max(0, n.right - p.right);
      // round only the clip corners that are the panel's own rounded corners
      const r = parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 0;
      const tl = top > 0 && left > 0 ? r : 0;
      const bl = bottom > 0 && left > 0 ? r : 0;
      clip = `inset(${top}px ${right}px ${bottom}px ${left}px round ${tl}px 0 0 ${bl}px)`;
      break;
    }
    lightClip = clip;
  }

  function updateNav() {
    navCollapsed = window.scrollY > 40;

    // menu button (below xl): light while it's over a dark panel (projects). the side nav (xl+)
    // doesn't use this; its light copy is clipped to the panel instead (updateLightClip)
    const probeY = 80;
    const probeX = window.innerWidth - 38;
    navOnDark = Array.from(document.querySelectorAll('[data-nav-dark]')).some((panel) => {
      const r = panel.getBoundingClientRect();
      return r.top <= probeY && r.bottom > probeY && r.left <= probeX && r.right > probeX;
    });
    updateLightClip();

    // active: the last section whose top has passed 40% down the viewport; contact (the last one) once at the bottom
    const line = window.innerHeight * 0.4;
    let current = 'about';
    for (const { id } of navLinks) {
      const r = document.getElementById(id)?.getBoundingClientRect();
      if (r && r.top <= line) current = id;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = 'contact';
    activeSection = current;
  }

  onMount(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateNav);
    };
    updateNav();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  });

  // shown in search results and link previews (svelte:head below)
  const description =
    'Product Designer & UI/UX Designer ★';

  // tells search engines which picture to show beside the result (static/thumbnail.jpg). link previews
  // use preview.png instead, through og:image below
  $: searchData = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: `${$page.url.origin}/`,
    name: "Emily Tsai's Portfolio",
    description,
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: `${$page.url.origin}/thumbnail.jpg`,
      width: 2160,
      height: 2160
    },
    mainEntity: {
      '@type': 'Person',
      name: 'Emily Tsai',
      url: `${$page.url.origin}/`,
      image: `${$page.url.origin}/thumbnail.jpg`
    }
  }).replace(/</g, '\\u003c');
</script>

<svelte:head>
  <title>Emily Tsai's Portfolio</title>
  <meta name="description" content={description} />

  <!-- search result thumbnail -->
  <meta name="robots" content="max-image-preview:large" />
  <meta name="thumbnail" content="{$page.url.origin}/thumbnail.jpg" />
  {@html `<script type="application/ld+json">${searchData}</${'script'}>`}

  <!-- link previews the image needs a full URL, so it's built from whatever domain the page is on -->
  <meta property="og:type" content="website" />
  <meta property="og:title" content="Emily Tsai's Portfolio" />
  <meta property="og:description" content={description} />
  <meta property="og:url" content="{$page.url.origin}/" />
  <meta property="og:image" content="{$page.url.origin}/preview.png" />
  <meta property="og:image:width" content="1760" />
  <meta property="og:image:height" content="861" />
  <meta property="og:image:alt" content="Emily Tsai's portfolio preview" />
  <!-- large card: shows the image wide, above the title -->
  <meta name="twitter:card" content="summary_large_image" />

  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700&family=Pinyon+Script&display=swap" rel="stylesheet"/>
  <link href="https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css" rel="stylesheet"/>

  <link
    rel="preload"
    as="image"
    href="/emi-hero.webp"
    type="image/webp"
    fetchpriority="high"
  />
  
</svelte:head>

<!-- intro screen-->
<!-- {#if showIntro}
  <section
    class="fixed inset-0 bg-zinc-900 flex items-center justify-center z-50 overflow-hidden"
    out:fade={{ duration: 500 }}
  > -->

  <!-- animate.css -->
    <!-- the face swaps while the flash is fully dimmed, so its last flash in reveals the new one -->
    <!-- <h1 class="intro-faces font-body text-6xl font-medium text-white relative z-20 animate__animated animate__flash" use:matchFaces>
      <span class="intro-face-first">(˶ᵔ ᵕ ᵔ˶)</span>
      <span class="intro-face-last"><span class="intro-paren">(</span><span class="intro-face-inner">˶<span class="intro-eye intro-eye-left">˃</span> ᵕ <span class="intro-eye intro-eye-right">˂</span>˶</span><span class="intro-paren">)</span></span>
    </h1>

    <div class="fixed inset-0 z-0 pointer-events-none"></div>
  </section>
{/if} -->

<!-- portfolio -->
<main
  class="relative min-h-screen text-white flex flex-col items-center"
>

<!-- navbar (desktop) -->
<!-- side nav (xl+): plain text, no background. collapses to its markers once scrolled; hover expands it.
     it's drawn twice: the real, dark-ink nav, and a light copy on top that's clipped to wherever a dark
     panel is behind the nav, so the nav is dark over white and light over the panel, split at the
     panel's edge. hover/open state is tracked in script so the copy (which ignores the pointer) mirrors it -->
{#snippet sideNavContent()}
  <ul class="side-nav-links">
    {#each navLinks as link}
      <li>
        <a
          href="#{link.id}"
          class="side-nav-link"
          class:is-active={activeSection === link.id}
          class:is-hover={hoveredLink === link.id}
          aria-current={activeSection === link.id ? 'true' : undefined}
          on:mouseenter={() => (hoveredLink = link.id)}
          on:mouseleave={() => (hoveredLink = null)}
        >
          <span class="side-nav-star" aria-hidden="true"></span>
          <span class="side-nav-label">{link.label}</span>
        </a>
      </li>
    {/each}
  </ul>
{/snippet}

<nav
  bind:this={sideNavEl}
  class="side-nav hero-pulse hidden xl:block font-body"
  class:is-collapsed={navCollapsed}
  class:is-open={navOpen}
  class:at-projects={activeSection === 'projects'}
  class:at-contact={activeSection === 'contact'}
  class:at-extra={activeSection === 'extra'}
  aria-label="Primary"
  on:mouseenter={() => (navOpen = true)}
  on:mouseleave={() => (navOpen = false)}
  on:focusin={() => (navOpen = true)}
  on:focusout={() => (navOpen = false)}
>
  {@render sideNavContent()}
</nav>

<!-- the light copy: same layout, never interactive, only visible where a dark panel is behind it -->
<div
  class="side-nav side-nav-light on-dark hero-pulse hidden xl:block font-body"
  class:is-collapsed={navCollapsed}
  class:is-open={navOpen}
  class:at-projects={activeSection === 'projects'}
  class:at-contact={activeSection === 'contact'}
  class:at-extra={activeSection === 'extra'}
  style="clip-path: {lightClip};"
  aria-hidden="true"
  inert
>
  {@render sideNavContent()}
</div>

<!-- menu button (below xl): no background, same tone switching as the side nav -->
<nav class="fixed top-6 right-6 z-50 xl:hidden" aria-label="Primary">
  <div class="hero-pulse transition-colors duration-300 {navOnDark ? 'text-[#f4ebf2]' : 'text-[#1f1f1f]'}">
    <button
      class="relative w-7 h-7 shrink-0 block"
      on:click={toggleMenu}
      aria-label="Toggle menu"
      aria-expanded={mobileMenuOpen}
    >
      <span class={`absolute left-0 w-7 h-0.5 rounded-full bg-current transition-all duration-300
        ${mobileMenuOpen ? 'rotate-45 top-3' : 'top-1'}`}></span>

      <span class={`absolute left-0 w-7 h-0.5 rounded-full bg-current transition-all duration-300
        ${mobileMenuOpen ? 'opacity-0 top-3' : 'top-3'}`}></span>

      <span class={`absolute left-0 w-7 h-0.5 rounded-full bg-current transition-all duration-300
        ${mobileMenuOpen ? '-rotate-45 top-3' : 'top-5'}`}></span>
    </button>
  </div>
</nav>

<!-- mobile dropdown -->
{#if mobileMenuOpen}
  <div class="xl:hidden fixed top-[80px] left-4 right-4 sm:left-auto sm:w-72 z-40 overflow-hidden">
    <div
      class="bg-[#1f1f1f] text-[#f4ebf2] flex flex-col items-center
             py-8 space-y-6 text-xl font-display font-medium rounded-3xl shadow-lg"
      in:slide={{ duration: 200 }}
      out:slide={{ duration: 200 }}
    >
      <a href="#about" on:click={toggleMenu} class="hover:text-[#b5c1ff] transition">About</a>
      <a href="#projects" on:click={toggleMenu} class="hover:text-[#b5c1ff] transition">Projects</a>
      <a href="#experience" on:click={toggleMenu} class="hover:text-[#b5c1ff] transition">Experience</a>
      <a href="#gallery" on:click={toggleMenu} class="hover:text-[#b5c1ff] transition">Gallery</a>
      <a href="#extra" on:click={toggleMenu} class="hover:text-[#b5c1ff] transition">Extra</a>
      <a href="#contact" on:click={toggleMenu} class="hover:text-[#b5c1ff] transition">Contact</a>
    </div>
  </div>
{/if}

<!-- hero -->
<Hero />

<!-- projects (bento grid) -->
<ProjectsBento />

<!-- experience (title on the white page, a deck of cards that slides out into a row as you scroll) -->
<Experience />

<!-- gallery (light surface, matches the hero) -->
<Gallery />

<!-- divider between gallery and extra: the "EXTRA ★" marquee bar, on the white page below the photos -->
<div class="section-divider mt-12 mb-5 sm:mt-14 sm:mb-7 lg:mt-16 lg:mb-8">
  <Marquee />
</div>

<!-- extra: four standalone panels straight on the white page (no wrapper panel) -->
<Extra />

<!-- contact: a floating light grey panel. it's light, so it isn't marked data-nav-dark and the side
     nav keeps its dark ink over it. it holds in the middle of the screen for a bit of scrolling (scrollHold) -->
<div id="contact" use:scrollHold class="mt-8 w-full sm:mt-12">
  <!-- as wide as the panel, so the stars can hang off its corners (the panel itself clips what sticks out).
       z above the sections before it (z-20), whose white backgrounds would cover the stars -->
  <div class="section-divider relative z-[25]">
    <div class="dark-panel panel-plum pt-14 pb-12 sm:pt-20 sm:pb-[4.5rem]" style="width: 100%">
      <Contact />
    </div>
    <!-- on xl the top star sits further in, clear of the side nav's dashes -->
    <span use:tapSpin class="corner-star -left-1.5 -top-2.5 w-[2.875rem] sm:-left-4 sm:-top-8 sm:w-[4.25rem] xl:-top-11 xl:left-[3.75rem] xl:w-[6.5rem]" style="--tilt: 15deg" aria-hidden="true">
      <img src="/star.png" alt="" draggable="false" />
    </span>
    <span use:tapSpin class="corner-star -bottom-2 -right-1 w-10 opacity-60 sm:-bottom-3.5 sm:-right-3 sm:w-[3.625rem] xl:-bottom-6 xl:-right-4 xl:w-[5.625rem]" style="--tilt: -15deg" aria-hidden="true">
      <img src="/star3.png" alt="" draggable="false" />
    </span>
  </div>
</div>

<!-- footer -->
  <!-- signature -->
  <div class="relative z-20 mt-12 flex justify-center sm:mt-16">
    <img 
      src="/signature.png" 
      alt="Emily Tsai signature" 
      class="w-24 sm:w-30 md:w-36"
      style="opacity: 0.8; filter: brightness(0);"
    />
  </div>
    <footer class="font-body relative z-20 text-center text-[#1f1f1f]/50 text-sm pt-6 pb-[calc(1.5rem+var(--panel-gap))]">
      <p>© 2026 Emily Tsai</p>
    </footer>

  </main>

<!-- peeking cat, pops out from the bottom, left, or right and ducks back on hover (or tap on touch screens) -->
<!-- disabled for now, uncomment along with the script blocks to bring it back
{#if catUp}
  <div
    class="peek-cat from-{catSide} font-body text-2xl text-white"
    style={catSide === 'bottom' ? `left: clamp(1rem, ${catOffset}%, calc(100% - 10rem))` : `top: clamp(5rem, ${catOffset}%, calc(100% - 12rem))`}
    aria-hidden="true"
    on:pointerenter={startleCat}
    in:peek={{ side: catSide, duration: 600, easing: backOut }}
    out:peek={{ side: catSide, duration: 450, easing: cubicIn }}
  >
    {#if catStartled}<span class="peek-cat-alert font-display">!!!</span>{/if}
    <span class="peek-cat-face" use:turnSideways={catSide}><span class="peek-cat-glyphs">ฅ₍^. .^₎ฅ</span></span>
  </div>
{/if}
-->