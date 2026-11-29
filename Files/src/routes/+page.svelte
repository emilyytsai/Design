<script lang="ts">
  import { onMount } from 'svelte';
  import { slide } from 'svelte/transition';
  import { fade } from 'svelte/transition';
  // import { backOut, cubicIn } from 'svelte/easing'; // peeking cat (disabled)
  import Hero from '$lib/hero.svelte';
  import ProjectsBento from '$lib/projects-bento.svelte';
  import Contact from '$lib/contact.svelte';
  import Gallery from '$lib/gallery.svelte';

  // let showIntro = true;
  let mobileMenuOpen = false;

  // setTimeout(() => {
  //   showIntro = false;
  // }, 2000);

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

  // side nav: collapses to dashes once scrolled, marks the section in view, and flips its text color
  // to stay readable over the white (hero, gallery) and plum (projects, contact) sections
  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'projects', label: 'Projects' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'contact', label: 'Contact' }
  ];
  const lightSections = ['home', 'gallery'];

  let navCollapsed = false;
  let navOnDark = false;
  let activeSection = 'home';

  function updateNav() {
    navCollapsed = window.scrollY > 40;

    // tone is read at the height the nav sits, near the top of the viewport
    const probe = 80;
    navOnDark = !lightSections.some((id) => {
      const r = document.getElementById(id)?.getBoundingClientRect();
      return r && r.top <= probe && r.bottom > probe;
    });

    // active: the last section whose top has passed 40% down the viewport; contact once at the bottom
    const line = window.innerHeight * 0.4;
    let current = 'home';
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
</script>

<svelte:head>
  <title>Emily Tsai's Portfolio</title>
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Fredoka:wght@500;600;700&family=Playfair+Display:ital,wght@1,600;1,700&display=swap" rel="stylesheet"/>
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
    <!-- <h1 class="intro-faces font-outfit text-6xl font-medium text-white relative z-20 animate__animated animate__flash" use:matchFaces>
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
<!-- side nav (xl+): plain text, no background. collapses to its markers once scrolled; hover expands it -->
<nav
  class="side-nav hero-pulse hidden xl:block font-outfit"
  class:is-collapsed={navCollapsed}
  class:on-dark={navOnDark}
  aria-label="Primary"
>
  <!-- name: on hover the hero's hand-drawn underline curve draws in beneath it -->
  <a href="#home" class="side-nav-name">
    <span class="side-nav-name-text">Emi</span>
    <svg class="side-nav-swoosh" viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true">
      <path d="M2 7 C 50 2, 150 2, 198 7" pathLength="1" />
    </svg>
  </a>
  <ul class="side-nav-links">
    {#each navLinks as link}
      <li>
        <a
          href="#{link.id}"
          class="side-nav-link"
          class:is-active={activeSection === link.id}
          aria-current={activeSection === link.id ? 'true' : undefined}
        >
          <span class="side-nav-dash" aria-hidden="true"></span>
          <span class="side-nav-label">{link.label}</span>
        </a>
      </li>
    {/each}
  </ul>
</nav>

<!-- menu button (below xl): no background, same tone switching as the side nav -->
<nav class="fixed top-6 right-6 z-50 xl:hidden" aria-label="Primary">
  <div class="hero-pulse transition-colors duration-300 {navOnDark ? 'text-[#f4ebf2]' : 'text-[#3a2e40]'}">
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
      class="bg-[#3e3140]/90 text-[#f4ebf2] backdrop-blur-md flex flex-col items-center
             py-8 space-y-6 text-xl font-fredoka font-medium rounded-3xl border-2 border-[#f4ebf2]/30 shadow-lg"
      in:slide={{ duration: 200 }}
      out:slide={{ duration: 200 }}
    >
      <a href="#home" on:click={toggleMenu} class="hover:text-[#b5c1ff] transition">Home</a>
      <a href="#projects" on:click={toggleMenu} class="hover:text-[#b5c1ff] transition">Projects</a>
      <a href="#gallery" on:click={toggleMenu} class="hover:text-[#b5c1ff] transition">Gallery</a>
      <a href="#contact" on:click={toggleMenu} class="hover:text-[#b5c1ff] transition">Contact</a>
    </div>
  </div>
{/if}

<!-- hero -->
<Hero />

<!-- projects (bento grid) -->
<ProjectsBento />

<!-- gallery (light surface, matches the hero) -->
<Gallery />

<!-- contact + footer live on the blush surface -->
<div class="w-full" style="background-color: #3e3140;">
<!-- contact -->
    <Contact />

<!-- footer -->
  <!-- signature -->
  <div class="relative z-20 mt-8 flex justify-center">
    <img 
      src="/signature.png" 
      alt="Emily Tsai signature" 
      class="w-24 sm:w-30 md:w-36"
      style="opacity: 0.85;"
    />
  </div>
    <footer class="font-outfit relative z-20 text-center text-[#f4ebf2]/50 text-sm py-6">
      <p>© 2026 Emily Tsai</p>
    </footer>
  </div>

  </main>

<!-- peeking cat, pops out from the bottom, left, or right and ducks back on hover (or tap on touch screens) -->
<!-- disabled for now, uncomment along with the script blocks to bring it back
{#if catUp}
  <div
    class="peek-cat from-{catSide} font-outfit text-2xl text-white"
    style={catSide === 'bottom' ? `left: clamp(1rem, ${catOffset}%, calc(100% - 10rem))` : `top: clamp(5rem, ${catOffset}%, calc(100% - 12rem))`}
    aria-hidden="true"
    on:pointerenter={startleCat}
    in:peek={{ side: catSide, duration: 600, easing: backOut }}
    out:peek={{ side: catSide, duration: 450, easing: cubicIn }}
  >
    {#if catStartled}<span class="peek-cat-alert font-fredoka">!!!</span>{/if}
    <span class="peek-cat-face" use:turnSideways={catSide}><span class="peek-cat-glyphs">ฅ₍^. .^₎ฅ</span></span>
  </div>
{/if}
-->