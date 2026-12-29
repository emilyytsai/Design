<!-- the text on a project card. the case study modal draws it too, so its first frames match the card exactly.
     spans only, since the card is a button. styles: .project-* in app.css -->
<script lang="ts">
  import type { CaseStudy } from './case-studies';

  export let cs: CaseStudy;
</script>

<span class="project-title">{cs.title}</span>
<span class="project-tagline">{cs.tagline}</span>
<!-- the first few of the tech stack. the case study lists all of it -->
<span class="project-tags">
  {#each cs.tags.slice(0, cs.size === 'lead' ? 5 : 3) as tag}
    <span class="project-tag">{tag}</span>
  {/each}
</span>
<span class="sr-only">View case study</span>
