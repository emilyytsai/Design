<script lang="ts">
  /**
   * A link with the sliding-icon/symbol and expanding-circle hover
   */
  export let href: string;
  /** the color the circle fills the button with on hover */
  export let fill: string | undefined = undefined;
  /** text and icon color on top of the fill */
  export let onFill: string | undefined = undefined;
  /** what the icon says about where the link goes. arrow: somewhere on this page. external: another
   *  site or file in a new tab (↗). star: the site's signature, kept for the one primary CTA */
  export let icon: 'arrow' | 'external' | 'star' = 'arrow';
  let className = '';
  export { className as class };
  export let style = '';

  $: vars = [fill && `--btn-fill: ${fill}`, onFill && `--btn-on-fill: ${onFill}`, style]
    .filter(Boolean)
    .join('; ');
</script>

<a {href} {...$$restProps} class="slide-btn {className}" style={vars}>
  {#each [2, 1] as n, i}
    {#if icon === 'star'}
      <span class="slide-arr slide-star slide-arr-{n}" aria-hidden="true">★</span>
    {:else}
      <svg class="slide-arr slide-arr-{n}" viewBox="0 0 24 24" aria-hidden="true">
        {#if icon === 'external'}
          <path d="M7 17 17 7" /><path d="M8 7h9v9" />
        {:else}
          <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
        {/if}
      </svg>
    {/if}
    {#if i === 0}
      <span class="slide-text"><slot /></span>
      <span class="slide-fill" aria-hidden="true"><span class="slide-circle"></span></span>
    {/if}
  {/each}
</a>
