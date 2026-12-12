<script lang="ts">
  import { scrollUnfold } from './scroll-unfold';

  const cards = [
    {
      title: 'video games in rotation:',
      items: ['valorant', 'overwatch', 'clash royale', 'slay the spire 2']
    },
    {
      title: 'current fav songs:',
      items: [
        'out getting ribs by king krule',
        'go away by weezer, west coast',
        "harvey by her's",
        'cico buff by cocteau twins'
      ]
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
          {#each card.items as item}
            <li class="flex gap-1.5 text-sm leading-snug text-[#1f1f1f]/75 sm:gap-2.5 sm:text-lg">
              <span class="extra-bullet" aria-hidden="true">★</span>
              <span>{item}</span>
            </li>
          {/each}
        </ul>
      </div>
    {/each}
  </div>
</section>
