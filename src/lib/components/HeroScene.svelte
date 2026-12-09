<script>
	import { base } from '$app/paths';
	// Full-bleed illustrated hero + case-study teaser scrolly. The illustrator's
	// layered canvas (2500×1767, all layers pre-registered) stays pinned for the
	// whole scene while two phases play over it:
	//   1. descend — continuous, scroll-linked (trackProgress): the four women
	//      translate down and scale up slightly, stepping toward the viewer.
	//   2. cases — step-based (inview, same centre-band trigger as <Step>): each
	//      case study isolates its woman; everything else dims behind a blurb card.
	// Purpose-built rather than a <Scrolly> variant: that component's two-column
	// sticky layout is the wrong shape for a full-bleed scene. Same progressive-
	// enhancement contract though — with descent 0 and no active case the markup
	// IS the finished composite, so SSR / no-JS / reduced-motion get the complete
	// hero and the blurbs read as plain cards scrolling over it.
	import { inview } from '$lib/actions/inview';
	import { trackProgress, prefersReducedMotion } from '$lib/stores/scroll';

	let { title = '', cases = [] } = $props();

	let descent = $state(0); // phase 1 progress, 0→1
	let activeCase = $state(null); // phase 2: null | index into cases

	// copy.cases order (Myanmar, West Papua, NMI) → woman layer number. Paint
	// order within .women is fixed by the art's own overlaps: 4, 3, 1, 2.
	const caseWoman = [2, 3, 1];
	const womenPaintOrder = [4, 3, 1, 2];

	const dimmed = $derived(activeCase !== null);
	const activeWoman = $derived(activeCase === null ? null : caseWoman[activeCase]);
	const titleHidden = $derived(descent > 0.85 || dimmed);

	// The spacer's raw viewport progress reaches ~0.55 as the first case step
	// nears the trigger band; remap so the descend completes just before it.
	const onDescend = (p) => {
		if (!$prefersReducedMotion) descent = Math.min(1, p / 0.55);
	};
	const setCase = (i) => {
		if (!$prefersReducedMotion) activeCase = i;
	};

	const stepTrigger = (i) => ({
		rootMargin: '-45% 0px -45% 0px',
		onChange: (v) => v && setCase(i)
	});

	const srcset = (slug) =>
		`${base}/illustrations/hero/${slug}-900.webp 900w, ${base}/illustrations/hero/${slug}-1800.webp 1800w`;
	const SIZES = '(orientation: portrait) 140vw, max(100vw, 142vh)';
	// Background paint order, bottom → top (verified against Hero-Full-Reference).
	const bgLayers = ['behind-smoke', 'smoke', 'machines', 'fence', 'ground', 'money'];
</script>

<section class="hero-scene">
	<div class="hero-sticky" style:--descent={descent}>
		<div
			class="canvas"
			role="img"
			aria-label="Four women from across the Asia-Pacific stand firm before a wall of chain-link fence, barbed wire, war machines and factory smoke, while banknotes fly up into the sky."
		>
			{#each bgLayers as slug, i}
				<img
					class="layer"
					src="{base}/illustrations/hero/{slug}-1800.webp"
					srcset={srcset(slug)}
					sizes={SIZES}
					width="2500"
					height="1767"
					alt=""
					loading="eager"
					decoding="async"
					fetchpriority={i === 0 ? 'high' : 'auto'}
				/>
			{/each}
			<div class="dim" class:on={dimmed} aria-hidden="true"></div>
			<div class="women" class:descending={descent > 0 && descent < 1}>
				{#each womenPaintOrder as n}
					<img
						class="layer woman"
						class:faded={dimmed && activeWoman !== n}
						src="{base}/illustrations/hero/woman-{n}-1800.webp"
						srcset={srcset(`woman-${n}`)}
						sizes={SIZES}
						width="2500"
						height="1767"
						alt=""
						loading="eager"
						decoding="async"
					/>
				{/each}
			</div>
		</div>
		<h1 class="hero-title" class:hidden={titleHidden}>{title}</h1>
	</div>

	<div class="hero-flow">
		<div
			class="descend-spacer"
			use:trackProgress={onDescend}
			use:inview={stepTrigger(null)}
		></div>
		{#each cases as c, i}
			<div class="case-step" use:inview={stepTrigger(i)}>
				<article class="case-card" class:right={caseWoman[i] <= 2}>
					<p class="eyebrow"><strong>{c.country}</strong> · {c.place}</p>
					<p class="stat">{c.stat}</p>
					{#if c.blurb}<p class="blurb">{c.blurb}</p>{/if}
					<a class="more" href="#beat-4">Read their story ↓</a>
				</article>
			</div>
		{/each}
		<div class="outro" use:inview={stepTrigger(null)}></div>
	</div>
</section>

<style>
	/* No transform/filter/overflow on .hero-scene or anything above it — any of
	   those would become the sticky containing block and break pinning in Safari. */
	.hero-scene {
		position: relative;
		background: #fff; /* matches the illustration's sky */
	}

	.hero-sticky {
		position: sticky;
		top: 0;
		height: 100vh;
		height: 100svh;
		overflow: hidden;
	}

	/* One registered canvas: size this box, every layer fills it. Bottom-anchored
	   cover — the sky crops from the top, the women and ground never leave frame.
	   141.5 = 100 × 2500 / 1767. */
	.canvas {
		position: absolute;
		bottom: 0;
		left: 50%;
		translate: -50% 0;
		aspect-ratio: 2500 / 1767;
		width: max(100vw, 141.5svh);
	}
	/* Portrait phones: scale the canvas so the four-woman group (~71% of canvas
	   width) fills the viewport; the white sky above holds the title. */
	@media (orientation: portrait) and (max-width: 820px) {
		.canvas {
			width: 140vw;
		}
	}

	.layer {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	.dim {
		position: absolute;
		inset: 0;
		background: rgb(17 20 15 / 0.45);
		opacity: 0;
		transition: opacity 400ms ease;
		pointer-events: none;
	}
	.dim.on {
		opacity: 1;
	}

	.women {
		position: absolute;
		inset: 0;
		transform-origin: 50% 92%; /* feet stay planted */
		transform: translate3d(0, calc(var(--descent, 0) * 4svh), 0)
			scale(calc(1 + var(--descent, 0) * 0.08));
	}
	.women.descending {
		will-change: transform;
	}
	.woman {
		transition: opacity 400ms ease;
	}
	.woman.faded {
		opacity: 0.3;
	}

	.hero-title {
		position: absolute;
		top: clamp(2.5rem, 8svh, 6rem);
		left: 50%;
		translate: -50% 0;
		width: min(92vw, 18ch);
		text-align: center;
		font-size: var(--text-display);
		font-weight: 750;
		color: var(--color-ink);
		/* Translucent blurred panel so the title reads over the illustration
		   while the sky/smoke behind it shows through the frosted glass. */
		padding: 0.4em 0.7em;
		border-radius: 0.75rem;
		background: color-mix(in srgb, var(--color-paper) 22%, transparent);
		backdrop-filter: blur(6px) saturate(1.05);
		-webkit-backdrop-filter: blur(6px) saturate(1.05);
		box-shadow: 0 12px 40px rgb(17 20 15 / 0.16);
		opacity: 1;
		transition: opacity 400ms ease;
	}
	@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
		.hero-title {
			background: color-mix(in srgb, var(--color-paper) 90%, transparent);
		}
	}
	@supports not (background: color-mix(in srgb, red 50%, transparent)) {
		.hero-title {
			background: rgb(247 245 240 / 0.88);
		}
	}
	.hero-title.hidden {
		opacity: 0;
	}

	/* The scroll track that drives both phases; sits above the sticky scene. */
	.hero-flow {
		position: relative;
		z-index: 10;
	}
	.descend-spacer {
		height: 70vh;
	}
	.outro {
		height: 30vh;
	}

	.case-step {
		min-height: 70svh;
		display: grid;
		align-items: start;
		padding: 14svh 1.5rem 0;
	}
	.case-card {
		background: color-mix(in srgb, var(--color-paper) 92%, transparent);
		backdrop-filter: blur(4px);
		-webkit-backdrop-filter: blur(4px);
		border-left: 3px solid var(--color-care-500);
		box-shadow: 0 12px 32px rgb(17 20 15 / 0.18);
		padding: 1.25rem 1.5rem;
		max-width: 34ch;
		margin-inline: auto;
	}
	@supports not (background: color-mix(in srgb, red 50%, transparent)) {
		.case-card {
			background: var(--color-paper);
		}
	}

	.eyebrow {
		font-family: var(--font-mono);
		font-size: var(--text-eyebrow);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--color-slate);
	}
	.eyebrow strong {
		font-weight: 700;
		color: var(--color-ink);
	}
	.stat {
		font-family: var(--font-display);
		font-size: clamp(1.35rem, 2.2vw, 1.75rem);
		line-height: 1.2;
		margin-top: 0.375rem;
	}
	.blurb {
		margin-top: 0.625rem;
		font-size: 1rem;
		line-height: 1.6;
	}
	.more {
		display: inline-block;
		margin-top: 0.75rem;
		font-weight: 600;
		font-size: 0.9375rem;
		color: var(--color-care-700);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	@media (min-width: 1024px) {
		.case-step {
			align-items: center;
			padding: 0 clamp(2rem, 8vw, 8rem);
		}
		/* Card sits opposite the highlighted woman (women 1–2 stand left of
		   centre → card right; woman 3 → card left). */
		.case-card {
			margin-inline: 0 auto;
		}
		.case-card.right {
			margin-inline: auto 0;
		}
	}
</style>
