<script lang="ts">
  import { onMount } from 'svelte';
  import { scrollUnfold } from './scroll-unfold';

  const PRELOAD_DELAY = 1500;
  let preload = false;

  onMount(() => {
    let timer: ReturnType<typeof setTimeout>;
    const start = () => {
      timer = setTimeout(() => (preload = true), PRELOAD_DELAY);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('load', start);
    };
  });

  const songs = [
    { name: 'out getting ribs by king krule', spotify: 'https://open.spotify.com/track/30JUrbIq4PsRjIvDz8freE?si=1fdd4f24d8c74651' },
    { name: 'go away by weezer, west coast', spotify: 'https://open.spotify.com/track/1O9D7P7Z1wMJXW19zTXrXi?si=51d06ab1d80749d4' },
    { name: "harvey by her's", spotify: 'https://open.spotify.com/track/1zFbBrZmJr1Z49HYe84dBg?si=b50cb3de38b34f6b' },
    { name: 'cico buff by cocteau twins', spotify: 'https://open.spotify.com/track/4csSjpkgRI06CpVeYfIjwM?si=de0ff2c647cb406e' }
  ];

  // Spotify's player comes in two heights: 80 is the slim one-line player (fits the narrow cards),
  // 152 is the bigger one with larger cover art
  const playerHeight = 80;

  // pulls the track ID out of a pasted link like https://open.spotify.com/track/<ID>?si=...
  // (a bare ID works too). anything else gives '' so the song falls back to a bullet
  function trackId(link: string) {
    const fromLink = link.match(/track\/([A-Za-z0-9]+)/);
    if (fromLink) return fromLink[1];
    return /^[A-Za-z0-9]{22}$/.test(link.trim()) ? link.trim() : '';
  }

  // touch screens: the card that was tapped lifts like a hovered one does with a mouse, until another card
  // or anywhere else on the page is tapped (.is-tapped in app.css)
  let tapped: string | null = null;
  const canHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function tapCard(title: string) {
    if (canHover()) return;
    tapped = tapped === title ? null : title;
  }
  function tapPage(event: MouseEvent) {
    if (tapped && !(event.target as Element).closest?.('.extra-card')) tapped = null;
  }

  const cards = [
    {
      title: 'video games in rotation:',
      items: ['Valorant', 'Overwatch', 'Balatro', 'Slay the Spire 2'],
      // phones only: its short list sits beside the taller songs card, so a bigger size fills the gap
      itemSize: 'text-[0.96875rem]',
      image: {
        src: '/videogames.jpg',
        width: 2880,
        height: 2160,
        alt: 'a chibi Valorant figure held up in front of a pixel-art desktop and a gaming keyboard'
      }
    },
    {
      title: 'current fav songs:',
      songs
    },
    {
      title: 'anime picks:',
      items: [
        'Attack on Titan',
        'My Dress Up Darling',
        'Spy x Family',
        'Firefly Wedding (current watch)'
      ],
      image: {
        src: '/anime.jpg',
        width: 1290,
        height: 967,
        alt: 'a selfie with purple hair, next to an anime character with matching purple hair'
      }
    },
    {
      title: 'my other side quests:',
      items: ['guitar', 'badminton (and any racket sport)', '2D art', 'magic the gathering'],
      image: {
        src: '/sidequests.jpg',
        width: 1015,
        height: 677,
        alt: 'playing a white electric guitar'
      }
    }
  ];
</script>

<svelte:window on:click={tapPage} />

<!-- extra: small personal bits as four standalone panels on the page, below the marquee divider.
     same width as the marquee and the panels above so all their edges line up -->
<section id="extra" class="section-divider fade-in font-body relative z-20">
  <!-- 4 cards: 2x2 on phones and tablets, 4 side by side on desktop. they start stacked at the
       top and unfold to their spots as the grid scrolls up (scrollUnfold) -->
  <div use:scrollUnfold class="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
    {#each cards as card (card.title)}
      <!-- flex column so the photo can sit at the bottom and fill the space left under shorter lists -->
      <!-- svelte-ignore a11y-click-events-have-key-events a11y-no-static-element-interactions -->
      <div class="extra-card flex flex-col px-4 py-5 sm:px-5 sm:py-7" class:is-tapped={tapped === card.title} on:click={() => tapCard(card.title)}>
        <p class="font-display text-lg leading-tight text-[#1f1f1f] sm:text-2xl lg:text-[1.625rem]">{card.title}</p>
        <!-- desktop only: the songs list fills its card and spreads the players out evenly, so the
             last one lines up with the bottom of the photos in the cards beside it -->
        <ul class={card.songs
          ? 'mt-3 space-y-2 sm:mt-4 sm:space-y-2.5 lg:flex lg:flex-1 lg:flex-col lg:justify-between lg:space-y-0'
          : 'mt-3 space-y-2 sm:mt-4 sm:space-y-2.5'}>
          {#if card.songs}
            {#each card.songs as song (song.name)}
              {@const id = trackId(song.spotify)}
              <li class="text-[0.859375rem] leading-snug text-[#1f1f1f]/75 sm:text-[1.09375rem]">
                {#if id}
                  <!-- on phones .spotify-frame scales the whole player down to 85% (see app.css) -->
                  <div class="spotify-frame">
                    <iframe
                      title={`${song.name} on Spotify`}
                      src={`https://open.spotify.com/embed/track/${id}`}
                      width="100%"
                      height={playerHeight}
                      style="border-radius: 12px"
                      frameborder="0"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      loading={preload ? 'eager' : 'lazy'}
                      class="block w-full"
                    ></iframe>
                  </div>
                {:else}
                  <span class="flex gap-1.5 sm:gap-2.5">
                    <span class="extra-bullet" aria-hidden="true">★</span>
                    <span>{song.name}</span>
                  </span>
                {/if}
              </li>
            {/each}
          {:else}
            {#each card.items ?? [] as item}
              <li class="flex gap-1.5 {card.itemSize ?? 'text-[0.859375rem]'} leading-snug text-[#1f1f1f]/75 sm:gap-2.5 sm:text-[1.09375rem]">
                <span class="extra-bullet" aria-hidden="true">★</span>
                <span>{item}</span>
              </li>
            {/each}
          {/if}
        </ul>
        {#if card.image}
          <!-- the photo as cropped (landscape), never re-cropped: 92% of the card width, centered, at its own height.
               mt-auto pushes it to the bottom of the card -->
          <div class="mt-auto pt-3 sm:pt-5">
            <img
              src={card.image.src}
              alt={card.image.alt}
              width={card.image.width}
              height={card.image.height}
              loading="lazy"
              decoding="async"
              class="mx-auto block h-auto w-[92%] rounded-xl sm:rounded-2xl"
            />
          </div>
        {/if}
      </div>
    {/each}
  </div>
</section>
