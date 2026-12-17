<script lang="ts">
  /**
   * A link with the sliding-arrow, expanding-circle hover: at rest it keeps its own look (whatever
   * button class it's given) with an arrow on the right; on hover a circle grows from the center to
   * fill it with `fill`, the text flips to `onFill`, the right arrow slides out while a second slides
   * in from the left, and the label shifts across. arrows use currentColor, so they always match the
   * text. styles: .slide-btn in app.css
   */
  export let href: string;
  /** the color the circle fills the button with on hover */
  export let fill: string | undefined = undefined;
  /** text and arrow color on top of the fill */
  export let onFill: string | undefined = undefined;
  /** stars (★) instead of arrows */
  export let star = false;
  let className = '';
  export { className as class };
  export let style = '';

  $: vars = [fill && `--btn-fill: ${fill}`, onFill && `--btn-on-fill: ${onFill}`, style]
    .filter(Boolean)
    .join('; ');
</script>

<a {href} {...$$restProps} class="slide-btn {className}" style={vars}>
  {#if star}
    <span class="slide-arr slide-star slide-arr-2" aria-hidden="true">★</span>
  {:else}
    <svg class="slide-arr slide-arr-2" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
    </svg>
  {/if}
  <span class="slide-text"><slot /></span>
  <span class="slide-fill" aria-hidden="true"><span class="slide-circle"></span></span>
  {#if star}
    <span class="slide-arr slide-star slide-arr-1" aria-hidden="true">★</span>
  {:else}
    <svg class="slide-arr slide-arr-1" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
    </svg>
  {/if}
</a>
