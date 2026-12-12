<script lang="ts">
  // the bar is two identical halves; the track slides left by exactly one half and loops. each half
  // ends with the same gap that sits between its items, so the spacing is even across the seam too.
  // each half repeats enough times to cover very wide screens
  export let text = 'EXTRA';
  export let separator = '★';
  export let label = 'Extra';
  const half = Array(10).fill(text);
</script>

<!-- "extra ★ extra ★ ..." in black text scrolling endlessly, straight on the page; keeps scrolling
     on hover. the text fades out toward both ends (.extra-marquee-fade) -->
<div class="extra-marquee" role="img" aria-label={label}>
  <div class="extra-marquee-fade">
    <div class="extra-marquee-track" aria-hidden="true">
      {#each [0, 1] as _}
        <div class="extra-marquee-half">
          {#each half as word}
            <span class="extra-marquee-word">{word}</span>
            <span class="extra-marquee-sep">{separator}</span>
          {/each}
        </div>
      {/each}
    </div>
  </div>
</div>
