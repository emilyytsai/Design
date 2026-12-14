<!-- experience: the heading inside a lace heart on the left, and a star timeline on a light grey panel (same
     shade as contact) on the right (stacked below lg) -->
<script lang="ts">
  import { scrollAssemble } from './scroll-assemble';

  type Experience = {
    role: string;
    org: string;
    start: string;
    end?: string;
    blurb: string;
  };

  // most recent first
  const experiences: Experience[] = [
    {
      role: 'Event Specialist Campus Launcher',
      org: 'DoorDash',
      start: '2026-08',
      blurb:
        'Planning and running student-facing events and activations from start to finish, adapting each one to audience feedback.'
    },
    {
      role: 'President',
      org: 'Video Game Development Club (VGDC)',
      start: '2025-10',
      blurb:
        'Leading strategy, events, and cross-team collaboration for 100+ members, with hands-on workshops on Unity, C#, and game architecture.'
    },
    {
      role: 'Co-Leader, Board Officer',
      org: 'Association for Computing Machinery (ACM)',
      start: '2025-06',
      blurb:
        'Helping 150+ students build technical skills through workshops, networking events, and semester-long open source projects.'
    },
    {
      role: 'Social Media Coordinator',
      org: 'CSUF Engineering & Computer Science ICC',
      start: '2025-06',
      end: '2026-05',
      blurb:
        'Managed social media strategy and content, increasing engagement and student participation across ECS organizations.'
    },
    {
      role: 'Researcher',
      org: 'CIC-PCUBED Research Program',
      start: '2025-06',
      end: '2025-08',
      blurb: 'Analyzed over a decade of Google and Meta stock data using Python and statistical modeling.'
    }
  ];

  // how long it lasted, counting both the first and last month (the way LinkedIn does). ongoing ones
  // count up to the current month, so they stay right without editing
  function duration({ start, end }: Experience) {
    const now = new Date();
    const [startYear, startMonth] = start.split('-').map(Number);
    const [endYear, endMonth] = end ? end.split('-').map(Number) : [now.getFullYear(), now.getMonth() + 1];
    const total = Math.max(1, (endYear - startYear) * 12 + (endMonth - startMonth) + 1);
    const years = Math.floor(total / 12);
    const months = total % 12;
    return [years && `${years} yr${years > 1 ? 's' : ''}`, months && `${months} mo${months > 1 ? 's' : ''}`]
      .filter(Boolean)
      .join(' ');
  }
</script>

<section id="experience" class="relative z-20 w-full bg-white pb-2 pt-14 sm:pt-20">
  <div class="mx-auto grid w-full max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[2fr_3fr] lg:items-center lg:gap-12 xl:px-4">
    <div class="experience-heart fade-in flex flex-col items-center justify-center text-center lg:items-start lg:text-left">
      <span class="label-periwinkle label-script inline-block text-[2.5rem] sm:text-[3rem]">Experience</span>
      <h4 use:scrollAssemble class="mt-3 max-w-[85%] lg:-ml-4 font-display text-3xl font-semibold text-[#1f1f1f] sm:max-w-[27rem] sm:text-4xl md:text-5xl">
        Leading & building community
      </h4>
      <p class="mt-3 font-body text-base text-[#1f1f1f]/60 sm:text-lg lg:ml-4">My leadership and <br class="sm:hidden" />work so far!</p>
    </div>

    <div class="experience-panel fade-in mx-auto w-full max-w-2xl rounded-[1.75rem] bg-[#efeffc] px-5 py-8 sm:rounded-[2.25rem] sm:p-10 lg:max-w-none">
      <ol class="timeline font-body">
        {#each experiences as item (item.role + item.org)}
          <li class="timeline-item">
            <span class="timeline-star" aria-hidden="true">★</span>
            <!-- role on top, with the organization below it as the highlighted title. the length sits beside the
                 role (below the organization on phones), so the organization gets the full width -->
            <div class="grid sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-x-4">
              <p class="text-[0.859375rem] font-medium text-[#1f1f1f]/70 sm:text-[1.09375rem]">{item.role}</p>
              <h5 class="font-display text-lg leading-tight text-[#1f1f1f] sm:col-span-2 sm:row-start-2 sm:text-2xl lg:text-[1.625rem]">{item.org}</h5>
              <p class="whitespace-nowrap text-[0.9375rem] font-medium text-[#1f1f1f]/60">
                {duration(item)}{#if !item.end}<span class="text-[#6f80dc]">&nbsp;· Present</span>{/if}
              </p>
            </div>
            <p class="mt-1 text-[0.9375rem] leading-relaxed text-[#1f1f1f]/50">{item.blurb}</p>
          </li>
        {/each}
      </ol>
    </div>
  </div>
</section>
