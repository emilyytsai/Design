<script lang="ts">
  import { scrollUnfold } from './scroll-unfold';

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

  const cards = [
    {
      title: 'video games in rotation:',
      items: ['valorant', 'overwatch', 'clash royale', 'slay the spire 2']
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
      ]
    },
    {
      title: 'my other side quests:',
      items: ['guitar', 'badminton (and any racket sport)', '2D art', 'magic the gathering']
    }
  ];
</script>

<!-- extra: small personal bits as four standalone panels on the page, below the marquee divider.
     same width as the marquee and the panels above so all their edges line up -->
<section id="extra" class="section-divider fade-in font-body relative z-20">
  <!-- 4 cards: 2x2 on phones and tablets, 4 side by side on desktop. they start stacked in the
       middle and unfold to their spots as the grid scrolls up (scrollUnfold) -->
  <div use:scrollUnfold class="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
    {#each cards as card (card.title)}
      <div class="extra-card px-4 py-6 sm:px-5 sm:py-8">
        <p class="font-display text-lg leading-tight text-[#1f1f1f] sm:text-2xl lg:text-[1.625rem]">{card.title}</p>
        <ul class="mt-3 space-y-2 sm:mt-4 sm:space-y-2.5">
          {#if card.songs}
            {#each card.songs as song (song.name)}
              {@const id = trackId(song.spotify)}
              <li class="text-sm leading-snug text-[#1f1f1f]/75 sm:text-lg">
                {#if id}
                  <iframe
                    title={`${song.name} on Spotify`}
                    src={`https://open.spotify.com/embed/track/${id}`}
                    width="100%"
                    height={playerHeight}
                    style="border-radius: 12px"
                    frameborder="0"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    class="block w-full"
                  ></iframe>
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
              <li class="flex gap-1.5 text-sm leading-snug text-[#1f1f1f]/75 sm:gap-2.5 sm:text-lg">
                <span class="extra-bullet" aria-hidden="true">★</span>
                <span>{item}</span>
              </li>
            {/each}
          {/if}
        </ul>
      </div>
    {/each}
  </div>
</section>
