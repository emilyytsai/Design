<script>
  import { scrollAssemble } from './scroll-assemble';
  import { gatherIn } from './scroll-entrances';
  const links = [
    { href: 'mailto:emilymaytsai@gmail.com', src: '/email.png', alt: 'email', target: null },
    { href: 'https://www.linkedin.com/in/emi-tsai/', src: '/linkedin.png', alt: 'linkedin', target: '_blank' },
    { href: 'https://www.instagram.com/emilyytsai/', src: '/instagram.png', alt: 'instagram', target: '_blank' },
    { href: 'https://discord.com/users/beeemi', src: '/discord.png', alt: 'discord', target: '_blank' },
    { href: 'https://www.github.com/emilyytsai', src: '/github.png', alt: 'github', target: '_blank' },
    { href: 'https://open.spotify.com/user/emilyishkewl?si=9ac8e340b3d04ba2', src: '/spotify.png', alt: 'spotify', target: '_blank' }
  ];
</script>

<!-- contact (the #contact link target is the wrapper in +page.svelte) -->
<section class="fade-in font-body relative z-20 w-full max-w-2xl lg:max-w-5xl mx-auto px-4 py-6 space-y-1 sm:space-y-3 lg:space-y-5 sm:mt-2">
  <span class="label-periwinkle label-script fade-in block w-fit mx-auto text-center text-[2.5rem] sm:text-[3rem]">Contact</span>
  <h4 use:scrollAssemble class="fade-in mt-3 font-display text-3xl sm:text-4xl md:text-5xl font-semibold text-[#1f1f1f] text-center">Let's create something together</h4>

  <p class="font-body text-base sm:text-lg text-[#1f1f1f]/60 text-center py-2">
    Feel free to reach out, I would love to connect!
  </p>

  <!-- icons roll in from the panel's edges into this row as you scroll (gatherIn) -->
  <div use:gatherIn class="flex flex-wrap justify-center gap-4 pt-4 sm:gap-5 lg:gap-6 z-20">
    {#each links as link}
      <a href={link.href} target={link.target} rel="noopener noreferrer" class="sticker-tile aspect-square h-[75px] sm:h-[80px] lg:h-[90px] w-auto">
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
</section>