<!-- experience: the heading, with a star timeline on a light panel below it -->
<script lang="ts">
  import { scrollAssemble } from './scroll-assemble';
  import { scrollTimeline } from './scroll-timeline';

  type Experience = {
    role: string;
    org: string;
    start: string;
    end?: string;
    /** the short version, for phones and tablets */
    blurb: string;
    /** the fuller version, for desktop (lg+) */
    details: string;
  };

  // most recent first
  const experiences: Experience[] = [
    {
      role: 'Event Specialist Campus Launcher',
      org: 'DoorDash',
      start: '2026-08',
      blurb:
        'Planning and running student-facing events and activations from start to finish, adapting each one to audience feedback.',
      details:
        'Managing student-facing events from planning through execution, adapting to audience feedback, and representing DoorDash as a campus brand ambassador to increase product awareness.'
    },
    {
      role: 'President',
      org: 'Video Game Development Club (VGDC)',
      start: '2025-10',
      blurb:
        'Leading strategy, events, and cross-team collaboration for 100+ members, with hands-on workshops on Unity, C#, and game architecture.',
      details:
        'Leading strategy, operations, and events for 100+ members, and teaching hands-on workshops on Unity, C#, and game architecture that increase engagement and project completion rates.'
    },
    {
      role: 'Co-Leader, Board Officer',
      org: 'Association for Computing Machinery (ACM)',
      start: '2025-06',
      blurb:
        'Helping 150+ students build technical skills through workshops, networking events, and semester-long open source projects.',
      details:
        'Helping 150+ students build technical skills through workshops, networking events, and mentorship, and leading open source project teams through Git-based workflows and code reviews.'
    },
    {
      role: 'Social Media Coordinator',
      org: 'CSUF Engineering & Computer Science ICC',
      start: '2025-06',
      end: '2026-05',
      blurb:
        'Managed social media strategy and content, increasing engagement and student participation across ECS organizations.',
      details:
        'Managed social media strategy and content to increase engagement, and promoted inter-club events to improve participation across ECS organizations.'
    },
    {
      role: 'Researcher',
      org: 'CIC-PCUBED Research Program',
      start: '2025-06',
      end: '2025-08',
      blurb: 'Analyzed over a decade of Google and Meta stock data using Python and statistical modeling.',
      details:
        'Analyzed over a decade of Google and Meta stock data with peers and faculty mentors, using Python and statistical modeling to study correlation, spread behavior, and cointegration.'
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
  <div class="fade-in mx-auto max-w-3xl px-4 text-center">
    <span class="label-periwinkle label-script inline-block text-[2.5rem] sm:text-[3rem]">Experience</span>
    <h4 use:scrollAssemble class="mt-3 font-display text-3xl font-semibold text-[#1f1f1f] sm:text-4xl md:text-5xl">
      Leading & building community
    </h4>
    <p class="mt-3 font-body text-base text-[#1f1f1f]/60 sm:text-lg">My leadership and work so far!</p>
  </div>

  <!-- .section-divider: as wide as the projects and contact panels, so their edges line up -->
  <div class="section-divider fade-in mt-8 rounded-[1.75rem] bg-[#efeffa] px-5 py-8 sm:mt-10 sm:rounded-[2.25rem] sm:p-10 lg:rounded-[2.75rem] xl:px-14">
    <ol use:scrollTimeline class="timeline font-body">
      {#each experiences as item (item.role + item.org)}
        <li class="timeline-item">
          <span class="timeline-star" aria-hidden="true">★</span>
          <!-- phones: one column. sm+: the length sits on the right. lg+: the role goes
               under the organization. 1400px+: three columns, with the blurb in
               the middle beside the role and organization, so each row stays short -->
          <div class="timeline-body grid sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-x-4 min-[1400px]:grid-cols-[33rem_minmax(0,1fr)_9.5rem] min-[1400px]:grid-rows-[auto_1fr] min-[1400px]:gap-x-20 min-[1536px]:gap-x-28">
            <p data-roll class="text-[0.9375rem] font-medium text-[#1f1f1f]/70 sm:text-[1.09375rem] lg:col-start-1 lg:row-start-2">{item.role}</p>
            <h5 data-roll class="font-display text-lg leading-tight text-[#1f1f1f] sm:col-span-2 sm:row-start-2 sm:text-2xl lg:col-span-1 lg:row-start-1 lg:text-[1.625rem]">{item.org}</h5>
            <p data-roll="whole" class="max-sm:-mt-1 whitespace-nowrap text-[0.9375rem] sm:text-[1.09375rem] lg:text-[0.9375rem] font-medium text-[#1f1f1f]/60 sm:text-right lg:col-start-2 lg:row-start-1 min-[1400px]:col-start-3">
              {duration(item)}{#if !item.end}<span class="text-[#6f80dc]">&nbsp;· Present</span>{/if}
            </p>
            <!-- only one of these shows: the short blurb below lg, the fuller one on desktop -->
            <p data-roll class="mt-1 text-pretty text-[0.859375rem] sm:text-[0.9375rem] leading-relaxed text-[#1f1f1f]/70 sm:col-span-2 lg:hidden">{item.blurb}</p>
            <p data-roll class="mt-1.5 hidden text-pretty pr-40 lg:block min-[1400px]:pr-0 text-base leading-relaxed text-[#1f1f1f]/70 col-span-2 min-[1400px]:col-span-1 min-[1400px]:col-start-2 min-[1400px]:row-span-2 min-[1400px]:row-start-1 min-[1400px]:self-start min-[1400px]:leading-normal">{item.details}</p>
          </div>
        </li>
      {/each}
    </ol>
  </div>
</section>
