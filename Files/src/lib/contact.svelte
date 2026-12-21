<script>
  import { scrollAssemble } from './scroll-assemble';
  import { gatherIn } from './scroll-entrances';

  const email = 'emilymaytsai@gmail.com';

  // professional links first (what a recruiter looks for), then the personal ones
  const links = [
    { href: `mailto:${email}`, src: '/email.png', alt: 'email', target: null },
    { href: 'https://www.linkedin.com/in/emi-tsai/', src: '/linkedin.png', alt: 'linkedin', target: '_blank' },
    { href: 'https://www.github.com/emilyytsai', src: '/github.png', alt: 'github', target: '_blank' },
    { href: 'https://www.instagram.com/emilyytsai/', src: '/instagram.png', alt: 'instagram', target: '_blank' },
    { href: 'https://discord.com/users/beeemi', src: '/discord.png', alt: 'discord', target: '_blank' },
    { href: 'https://open.spotify.com/user/emilyishkewl?si=9ac8e340b3d04ba2', src: '/spotify.png', alt: 'spotify', target: '_blank' }
  ];

  // copy the address rather than rely on mailto:, which does nothing for people without a mail app set up
  let copied = false;
  let copiedTimer = 0;
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // older browsers / no clipboard permission: select the address so it can be copied by hand
      const el = document.getElementById('contact-email');
      if (el) getSelection()?.selectAllChildren(el);
      return;
    }
    copied = true;
    clearTimeout(copiedTimer);
    copiedTimer = window.setTimeout(() => (copied = false), 2000);
  }
</script>

<!-- contact (the #contact link target is the wrapper in +page.svelte) -->
<section class="fade-in font-body relative z-20 w-full max-w-2xl lg:max-w-5xl mx-auto px-4 py-6 space-y-1 sm:space-y-3 lg:space-y-5 sm:mt-2">
  <span class="label-periwinkle label-script fade-in block w-fit mx-auto text-center text-[2.5rem] sm:text-[3rem]">Contact</span>
  <h4 use:scrollAssemble class="fade-in mt-3 font-display text-3xl sm:text-4xl md:text-5xl font-semibold text-[#1f1f1f] text-center">Let's create something together</h4>

  <p class="font-body text-base sm:text-lg text-[#1f1f1f]/60 text-center py-2">
    Feel free to reach out, I would love to connect!
  </p>

  <!-- icons roll in from the panel's edges into this row as you scroll (gatherIn) -->
  <div use:gatherIn class="flex flex-wrap items-center justify-center gap-4 pt-4 sm:gap-5 lg:gap-6 z-20">
    {#each links as link}
      <a
        href={link.href}
        target={link.target}
        rel="noopener noreferrer"
        class="sticker-tile aspect-square h-[75px] sm:h-[80px] lg:h-[90px] w-auto"
      >
        <!-- the icon's shape is used as a mask so it can be tinted any color -->
        <span
          role="img"
          aria-label={link.alt}
          class="block h-full w-full bg-[#1f1f1f]"
          style={`-webkit-mask: url(${link.src}) center / contain no-repeat; mask: url(${link.src}) center / contain no-repeat;`}
        ></span>
      </a>
    {/each}
  </div>

  <!-- the address itself and a button, both of which copy it. they rise into place once the icons above have
       rolled in (.rise-after in app.css, timed off the icon row's .is-rolled) -->
  <div class="rise-after flex flex-wrap items-center justify-center gap-x-6 gap-y-4 !mt-8 sm:!mt-10">
    <button id="contact-email" type="button" class="text-link contact-email text-base sm:text-lg" title="Copy email" on:click={copyEmail}>{email}</button>
    <button type="button" class="cta-sharp copy-btn" on:click={copyEmail}>
      {#if copied}
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
        Copied!
      {:else}
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2.5" /><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5" /></svg>
        Copy email
      {/if}
    </button>
    <span class="sr-only" aria-live="polite">{copied ? 'Email copied to clipboard' : ''}</span>
  </div>
</section>
