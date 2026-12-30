// Case study content for the project showcase.

export interface CaseStudyLink {
	label: string;
	href: string;
}

export interface CaseStudy {
	id: string;
	title: string;
	tagline: string;
	image: string; // with a video, this is its first frame, so the video starts without a visible change
	tags: string[];
	video?: string; // a short silent loop that plays over the image on the card (video-preview.ts)
	backup?: string; // a screenshot that takes over if the video can't load or play
	videoPosition?: string; // which part of the video stays in view when the card crops it, centered by default
	size: 'lead' | 'half' | 'game'; // the wide card on top, two to a row, or the small games row
	darkShot?: boolean; // the screenshot is dark, so the phone menu button turns white over it
	accent: string; // tailwind-friendly hex used for accents in the modal
	links: CaseStudyLink[];
	problem: string;
	research: string[];
	iteration: string[];
	solution: string;
	impact: string[];
}

// the cards' colors, kept to two the site already uses: the projects are the pink of Extra's cards
// (.extra-card in app.css) and the games the light grey of the panels (.panel-plum)
export const cardColor = (cs: CaseStudy) => (cs.size === 'game' ? '#efeff2' : '#efe6ec');

export const caseStudies: CaseStudy[] = [
	{
		id: 'sonarpath',
		title: 'SonarPath',
		tagline: 'Hackathon-winning real-time sea routing tool that visualizes underwater noise impact',
		image: '/previews/sonarpath.webp',
		video: '/previews/sonarpath.mp4',
		backup: '/project-1.webp',
		tags: ['React', 'Vite', 'TypeScript', 'ArcGIS Maps SDK', 'Gemini API'],
		size: 'lead',
		darkShot: true,
		accent: '#a07fd4',
		links: [
			{ label: 'Demo', href: 'https://sonarpath.vercel.app/' },
			{ label: 'Devpost', href: 'https://devpost.com/software/sonarpath' },
			{ label: 'GitHub', href: 'https://github.com/emilyytsai/SonarPath' }
		],
		problem:
			"Commercial shipping lanes cut straight through critical marine mammal habitats, and captains plotting a route have no way to see the acoustic impact of their path before setting sail. At FullyHacks 2026, our team set out to make that invisible cost visible.",
		research: [
			'Route-planning tools show distance and fuel cost, but nothing about underwater noise pollution.',
			'Marine conservation data (whale migration corridors, noise-sensitivity zones) exists, but lives in disconnected, hard-to-read scientific datasets.',
			'Anyone without a GIS background needed a way to compare routes side by side without learning the underlying data.'
		],
		iteration: [
			'Sketched three interaction models for comparing routes before settling on a split map + score view.',
			'Integrated the ArcGIS Maps SDK to plot real bathymetric and marine-traffic data, iterating on how to layer noise-impact zones without cluttering the map.',
			'Used the Gemini API to translate raw noise-impact scores into plain-language route summaries non-experts could read at a glance.'
		],
		solution:
			'A real-time sea routing tool: drop a start and end port, get multiple route options, and see each one scored and visualized by its underwater noise footprint, with an AI-generated summary explaining the trade-offs in plain language.',
		impact: [
			'Won Best Social Impact & Sustainability at FullyHacks 2026.',
			'Owned the ArcGIS map integration and the UI/UX for the routing and comparison experience.'
		]
	},
	{
		id: 'finlife',
		title: 'FinLife',
		tagline: 'A "what if" simulator that shows how big money decisions change your financial life',
		image: '/previews/finlife.webp',
		video: '/previews/finlife.mp4',
		backup: '/project-4.webp',
		tags: [
			'Next.js',
			'React',
			'TypeScript',
			'Tailwind',
			'Framer Motion',
			'Recharts',
			'FastAPI',
			'DynamoDB'
		],
		size: 'half',
		darkShot: true,
		accent: '#656fb5',
		links: [
			{ label: 'Demo', href: 'https://finlife-dev.vercel.app/' },
			{ label: 'GitHub', href: 'https://github.com/emilyytsai/FinLife' }
		],
		problem:
			'People make major financial decisions, like buying a house, having a kid or taking on a car loan, without understanding their long-term impact. At LPL Financial’s University Hackathon, my team built an approachable tool that lets anyone explore “what if?” scenarios and visualize their financial future.',
		research: [
			'Most people can\'t turn a single decision like "a $350k house at 28" into its effects decades later on cash, debt and retirement savings.',
			'Users without financial training needed something they could understand at a glance and at any skill level.',
			'Advisors get little context before a first meeting. A shareable summary of what the client explored makes that meeting more productive.'
		],
		iteration: [
			'Started with a conventional layout: a side insights panel and flat SVG icons. Testing it showed the panel competed with the timeline, so I replaced it with hover insights that appear in context.',
			'Rebuilt the icons as 3D point-cloud models drawn as LiDAR-style dots that scan in from the bottom up.',
			'Overhauled the UI into a dark palette with floating, glassmorphism financial cards, and later added a light mode with navy accents.',
			'Designed a time-travel age slider. Dragging it moves the scene through your life, and any what-if you add sends you straight to the year it happens.'
		],
		solution:
			'FinLife, an app that helps users understand their financial health and explore how major life decisions impact their future. Users can test “what if” scenarios, compare projected financial outcomes, and generate a shareable advisor brief, all in one accessible platform.',
		impact: [
			'Owned the entire frontend and product design on a team of four at LPL Financial\'s University Hackathon, from the 3D point-cloud scene to the time-travel slider.'
		]
	},
	{
		id: 'nodebud',
		title: 'NodeBud',
		tagline: 'An AI mock-interview platform, designed from wireframe to shipped design system',
		image: '/previews/nodebud.webp',
		video: '/previews/nodebud.mp4',
		backup: '/project-2.webp',
		tags: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'shadcn/ui'],
		size: 'half',
		darkShot: true,
		accent: '#4D7BF0',
		links: [
			{ label: 'Demo', href: 'https://nodebud.vercel.app/' },
			{ label: 'Devpost', href: 'https://devpost.com/software/nodebud' },
			{ label: 'GitHub', href: 'https://github.com/emilyytsai/NodeBud' }
		],
		problem:
			'Students preparing for technical interviews mostly get practice from friends or paid platforms. There was no free, low-pressure space to rehearse a full interview flow and get structured feedback.',
		research: [
			"Talked with peers in ACM about what made past mock-interview practice frustrating: scheduling friction, generic questions, no way to review how you actually answered.",
			'Sketched the core flow (start interview, answer, review) and walked it through with teammates before writing UI code.',
			'Ran informal usability passes on early wireframes with peers to catch confusing steps before build.'
		],
		iteration: [
			'Moved from wireframes to a shadcn/ui + Tailwind component library so the interview flow, feedback screens, and dashboard shared one visual language.',
			'Refined the design system through several rounds of peer usability testing, tightening flows testers stumbled on.'
		],
		solution:
			'A Next.js/React web app that walks a student through a mock interview and structured feedback, built on a reusable design system designed and implemented end-to-end.',
		impact: [
			'Owned the full UI/UX design and frontend build, from wireframes to a shipped, reusable design system.',
			"Used as ACM Node Buds' interview-practice tool."
		]
	},
	{
		id: 'hug-atelier',
		title: 'HUG Atelier Lookbook',
		tagline: 'An interactive digital lookbook designed to transform how customers explore jewelry',
		image: '/previews/hugatelier.webp',
		video: '/previews/hugatelier.mp4',
		backup: '/project-3.webp',
		videoPosition: '50% 0', // keeps the logo at the top
		tags: ['JavaScript', 'Tailwind CSS v4', 'Node.js'],
		size: 'half',
		accent: '#E8D9C0',
		links: [{ label: 'Demo', href: 'https://hug-atelier.vercel.app/' }],
		problem:
			'HUG Atelier needed a better way to showcase its freshwater pearl jewelry at pop-up events, where printed catalogs and websites fail to capture each piece’s unique beauty. It also had to keep working on weak venue wifi, and the owner had to be able to update it without a developer.',
		research: [
			'Pop-up venues often have unreliable Wi-Fi, and unattended tablets risk exposing personal apps, photos, and notifications to clients.',
			"Editing: the person updating the collection isn't a developer. Smart quotes in TextEdit, or a .js file that runs when double-clicked on Windows, could silently break the whole catalog.",
			'Messy source data: two supplier sheets disagreed on 13 fields (pearl shape, material) across the 40 live pieces and the jewelry prices came in VND.'
		],
		iteration: [
			'Built a working digital catalog: an auto-rotating hero carousel, a split-screen piece view, hover zoom, and a touch-and-hold navigation for tablets.',
			'Added tablet gestures one review round at a time: pinch-to-zoom, pull-down-to-close, swiping through photos and then on to the next piece, and a browsable grid of all jewelry pieces.',
			"A collaborative design review refined the typography, carousel animations, button interactions, and the logo’s dynamic color-changing effect.",
			'Consolidated the catalog into 40 named pieces, resolved conflicting supplier data, standardized VND-to-USD price conversions and rounding, and verified every price before importing the collection.'
		],
		solution:
			"Launched an interactive, tablet-first digital lookbook used at HUG Atelier pop-ups, transforming pearl browsing into a hands-on shopping experience. A built-in validation tool enables code-free updates to all 40 jewelry pieces.",
		impact: [
			"Used live at HUG Atelier's pop-up shop, where clients browsed the collection on a tablet right at the table."
		]
	},
	{
		id: 'emiroll',
		title: 'emiroll',
		tagline: 'An interactive, digicam-inspired camera roll with some of my favorite memories',
		image: '/previews/emiroll.webp',
		video: '/previews/emiroll.mp4',
		backup: '/project-5.webp',
		tags: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Motion'],
		size: 'half',
		accent: '#b8bdf5',
		links: [
			{ label: 'Demo', href: 'https://www.emiroll.dev/' },
			{ label: 'GitHub', href: 'https://github.com/emilyytsai/emiroll' }
		],
		problem:
			'Photo galleries usually show pictures as a flat grid of thumbnails, which feels impersonal for everyday memories with friends. I wanted a space for moments from my camera roll that feels playful and interactive in a digicam form',
		research: [
			'Standard grid galleries make every photo look the same weight and lose the feeling of flipping through a camera after a day out.',
			'I wanted the experience to feel simple so that users can browse one moment at a time, with an easy way to jump to the full gallery.'
		],
		iteration: [
			'Designed and hand drew a pastel camera as the main interface, with the photo shown on its screen and a short caption underneath.',
			'Turned the camera controls into real navigation, like how the D-pad arrows navigate through photos, and stickers and a charm strap to add to the aesthetic',
			'Used Motion to animate transitions between photos so browsing feels like clicking through a real camera.'
		],
		solution:
			'emiroll, a Next.js site that presents my photos through an illustrated digital camera, with captioned moments, camera-button navigation and a full gallery view.',
		impact:	[
			'Reimagined the traditional photo gallery as a playful digital camera, combining custom illustration, interactive navigation, and motion design.',
  			'Brought the concept to life through end-to-end design and development.',
			'Live at emiroll.dev'
		]
	},
	{
		id: 'oddinary-farm',
		title: 'Oddinary Farm',
		tagline: 'A consistent and reusable UI animation system for a game shipped on Steam',
		image: '/game-5.webp',
		tags: ['Unity', 'C#', 'GitHub'],
		size: 'game',
		accent: '#EB9F3D',
		links: [
			{ label: 'Steam', href: 'https://store.steampowered.com/app/3848990/Oddinary_Farm/' },
			{ label: 'Discord', href: 'https://discord.gg/k5CdXyMwHm' }
		],
		problem:
			"The game's UI needed consistent, readable button states across dozens of menus without slowing down a small dev team.",
		research: [
			'Playtesters kept losing track of which buttons were interactive vs. decorative in early menu passes.'
		],
		iteration: [
			'Built a reusable set of UI button animation classes so every menu inherits the same hover/press feedback automatically.'
		],
		solution:
			'A shared UI animation system layered across every menu, plus oversight of development workflows and creative direction.',
		impact: ['Shipped and listed on Steam.']
	},
	{
		id: 'out-of-this-world-cafe',
		title: 'Out of This World Cafe',
		tagline: 'A Hackathon-winning game made from start to finish in 24 hours',
		image: '/game-1.webp',
		tags: ['Unity', 'C#', 'GitHub'],
		size: 'game',
		accent: '#e9b4d9',
		links: [
			{ label: 'Devpost', href: 'https://devpost.com/software/out-of-this-world-cafe' },
			{ label: 'GitHub', href: 'https://github.com/emilyytsai/OutOfThisWorldCafe' }
		],
		problem:
			'At FullyHacks 2025, our team had 24 hours to make a game feel polished: mechanics, animation, and UI all had to click together fast.',
		research: [
			'Quick playtests between build sprints showed which mechanics read as fun immediately vs. which needed clearer UI signposting.'
		],
		iteration: [
			'Guided the process across game mechanics, animations, and UI/UX in tight feedback loops with the team.'
		],
		solution:
			'A polished Hackathon game with cohesive UI/UX and gameplay systems, built under serious time pressure.',
		impact: ['Won Best Game at FullyHacks 2025.']
	},
	{
		id: 'wave-rave',
		title: 'Wave Rave',
		tagline: 'Tuning UI and enemy pacing so encounters feel fair',
		image: '/game-6.webp',
		tags: ['Unity', 'C#', 'GitHub'],
		size: 'game',
		accent: '#9CE2FF',
		links: [
			{ label: 'itch.io', href: 'https://pomjellies.itch.io/wave-rave' },
			{ label: 'GitHub', href: 'https://github.com/21ttran11/RhythmGame' }
		],
		problem: 'The game needed clear UI and a balanced sense of challenge from its enemy encounters.',
		research: ['Early playthroughs showed spawn patterns that felt either too sparse or overwhelming.'],
		iteration: [
			'Implemented UI elements and menus, then iterated on the enemy spawning system to tune pacing.'
		],
		solution:
			'Polished UI/menus paired with a tuned enemy-spawn system that keeps encounters challenging but fair.',
		impact: ['Shipped and published on itch.io.']
	},
	{
		id: 'country-life-cafe',
		title: 'Country Life Cafe',
		tagline: 'Procedural difficulty scaling tuned from real playtest drop-off',
		image: '/game-3.webp',
		tags: ['Unity', 'C#', 'GitHub'],
		size: 'game',
		accent: '#85969E',
		links: [
			{ label: 'Demo Video', href: 'https://www.youtube.com/watch?v=Vb7xCwOkYAs' },
			{ label: 'GitHub', href: 'https://github.com/emilyytsai/CountryLifeCafe' }
		],
		problem:
			'As lead, the game needed to stay engaging across a wide range of player skill without hand-tuning every level.',
		research: [
			'Early builds were either too easy or spiked in difficulty; team playtests surfaced exactly where players dropped off.'
		],
		iteration: [
			'Designed and implemented procedural difficulty scaling, then iterated on the curve using playtest drop-off points, alongside the core UI systems and gameplay loop.'
		],
		solution:
			'A cohesive gameplay loop with UI systems and a difficulty curve that adapts to how the player is doing, backed by a managed asset pipeline for a growing team.',
		impact: ['Led the development team from gameplay loop through asset integration.']
	}
];
