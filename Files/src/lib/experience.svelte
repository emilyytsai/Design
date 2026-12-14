<!-- experience: the heading, with a deck of cards below it that slides out into a row as you scroll -->
<script lang="ts">
  import { scrollAssemble } from './scroll-assemble';
  import { scrollDeal } from './scroll-deal';

  type Experience = {
    role: string;
    org: string;
    start: string;
    end?: string;
    /** the short version, for narrow cards (below 1400px) */
    blurb: string;
    /** the fuller version, for 1400px and up */
    details: string;
  };

  // most recent first
  const experiences: Experience[] = [
    {
      role: 'Event Specialist Campus Launcher',
      org: 'DoorDash',
      start: '2026-08',
      blurb:
        'Representing DoorDash as a campus brand ambassador, planning and running student-facing events and adapting to audience feedback.',
      details:
        'Managing student-facing events and activations from planning through execution, adapting each one to audience feedback, and representing DoorDash as a campus brand ambassador to increase product awareness.'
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
        'Helping 150+ students build technical skills through workshops, networking events, and mentorship, and leading open source teams through Git workflows and code reviews.'
    },
    {
      role: 'Social Media Coordinator',
      org: 'CSUF Engineering & Computer Science ICC',
      start: '2025-06',
      end: '2026-05',
      blurb:
        'Managed social media content and promoted inter-club events, increasing engagement across ECS organizations.',
      details:
        "Managed social media strategy and content creation to increase student engagement, and promoted inter-club events to improve participation and outreach across ECS organizations."
    },
    {
      role: 'Undergraduate Researcher',
      org: 'CIC-PCUBED Research Program',
      start: '2025-06',
      end: '2025-08',
      blurb:
        'Researched over a decade of Google and Meta stock data with peers and faculty mentors, using Python to model correlation and spread behavior.',
      details:
        'Conducted quantitative finance research on over a decade of Google and Meta stock data, working with peers and faculty mentors to model correlation, spread behavior, and cointegration in Python.'
    }
  ];

  // where each card's star sits: half off a different edge every time, like a sticker, so it never covers
  // the text. in card order; --tilt is its angle
  const starSpots = [
    'top: -0.68rem; right: 1.5rem; --tilt: 14deg',
    'bottom: -0.68rem; left: 1.75rem; --tilt: -12deg',
    'top: 44%; right: -0.68rem; --tilt: 22deg',
    'top: -0.85rem; left: 36%; --tilt: -18deg',
    'bottom: -0.68rem; right: 2.25rem; --tilt: 8deg'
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

<section id="experience" class="relative z-20 w-full bg-white pb-6 pt-14 sm:pt-20">
  <div use:scrollDeal class="deal">
    <!-- everything in here stays on screen while the cards slide out -->
    <div class="deal-pin">
      <div class="fade-in mx-auto max-w-3xl px-4 text-center">
        <span class="label-periwinkle label-script inline-block text-[2.5rem] sm:text-[3rem]">Experience</span>
        <h4 use:scrollAssemble class="mt-3 font-display text-3xl font-semibold text-[#1f1f1f] sm:text-4xl md:text-5xl">
          Leading & building community
        </h4>
        <p class="mt-3 font-body text-base text-[#1f1f1f]/60 sm:text-lg">My leadership and work so far!</p>
      </div>

      <!-- .section-divider: as wide as the projects and contact panels, so their edges line up -->
      <ol class="deal-row section-divider mt-8 font-body sm:mt-10">
        {#each experiences as item, i (item.role + item.org)}
          <li class="deal-card">
            <span class="deal-star" style={starSpots[i % starSpots.length]} aria-hidden="true">★</span>
            <h5 class="text-balance font-display text-2xl leading-[1.15] text-[#1f1f1f] min-[1400px]:text-[1.625rem]">{item.org}</h5>
            <p class="mt-1.5 text-base font-medium leading-snug text-[#1f1f1f]/70 min-[1400px]:text-[1.0625rem]">{item.role}</p>
            <p class="mt-1 whitespace-nowrap text-[0.9375rem] font-medium text-[#1f1f1f]/60">
              {duration(item)}{#if !item.end}<span class="text-[#6f80dc]">&nbsp;· Present</span>{/if}
            </p>
            <!-- only one of these shows: the fuller blurb once the cards are wide enough for it -->
            <p class="mt-auto text-pretty pt-5 text-[0.9375rem] leading-relaxed text-[#1f1f1f]/70 min-[1400px]:hidden">{item.blurb}</p>
            <p class="mt-auto hidden text-pretty pt-5 text-base leading-normal text-[#1f1f1f]/70 min-[1400px]:block">{item.details}</p>
          </li>
        {/each}
      </ol>
    </div>
  </div>
</section>
