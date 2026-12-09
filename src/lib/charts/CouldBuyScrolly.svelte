<script>
	import { base } from '$app/paths';
	// Beat 3 — one year of world military spending against what the same money
	// could buy. Two grids of the same 28 fighter jets: the left stays military,
	// and in the right one the jets transform, a few at a time, into whatever that
	// step's alternative would have bought. One icon = US$100 billion throughout.
	//
	// The crossfade is the story's existing idiom — SwapIcon does the same thing
	// one glyph at a time in the grid just above ("a missile is also a clinic
	// forgone"). Here it runs across a whole year of spending.
	//
	// One icon = one per cent of a year, so a full grid of 100 simply IS the year
	// and no reader has to be told what an icon is worth. That only works if the
	// icons survive being small: the illustrator's items are fine line drawings
	// and wash out below roughly 45px, so this scrolly takes the full measure
	// (<Scrolly wide>) rather than half of it, which puts each cell near 55px.
	import data from '$lib/data/what_milex_could_buy.json';
	import { jitter } from '$lib/viz/waffle';

	let { stage = null, heading = "" } = $props();

	// SIPRI 2025 world total in current US$ — the story's "US$2.9 trillion".
	const WORLD_BN = 2886.57;
	// 14 columns, not 10. The graphic has to fit one viewport now that the
	// headline pins with it, and schooling's 180 cells are what set the height:
	// at 10 cols that is 18 rows and ~1000px, well past a 762px screen. 14 cols
	// puts it at 13 rows, with cells near 39px — small, but legible enough, and
	// the whole comparison stays on screen.
	const COLS = 14;
	const YEAR = 100; // one icon = one per cent of a year, so a full grid IS the year
	const PER_ICON_BN = WORLD_BN / YEAR; // ≈ US$28.9bn

	// Illustrated items exist for the jet, wheat and hospital bed. Climate and
	// schooling have none yet and borrow SwapIcon's glyphs as a marked stand-in —
	// see project-management/2026-09-14-illustration-and-campaign-brief.md
	const GLYPH = {
		solar: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19',
		book: 'M3 5c3-1 6-1 9 1 3-2 6-2 9-1v13c-3-1-6-1-9 1-3-2-6-2-9-1Zm9 1v13'
	};
	const ICON = {
		'End world hunger': { img: base + '/illustrations/items/wheat.webp', alt: 'sheaves of wheat' },
		'Vaccinate every child': { img: base + '/illustrations/items/bed.webp', alt: 'hospital beds' },
		'Climate adaptation (developing world)': { glyph: 'solar', alt: 'solar panels' },
		'12 yrs education for every child': { glyph: 'book', alt: 'books' }
	};

	const goals = data.map((d) => ({
		...d,
		icon: ICON[d.goal],
		count: Math.max(1, Math.round(d.pct))
	}));

	// Scrolly holds `stage` at null for SSR, no-JS and prefers-reduced-motion. The
	// grid can only show one alternative at a time, so null renders the state the
	// scrolly builds towards — schooling, the one that overruns the year. Every
	// other figure is in the step prose, which renders regardless.
	const goal = $derived(goals[stage ?? goals.length - 1]);
	// Always lay out the tallest state's cells. Schooling needs 180 against the
	// year's 100, so letting the grid grow when that step arrives would resize a
	// sticky box mid-scroll (measured: 1088px against a 762px viewport) and shunt
	// everything the reader was looking at. Surplus cells are invisible but hold
	// their space, so the graphic is anchored at the top and never reflows.
	const MAX_CELLS = Math.max(YEAR, ...goals.map((g) => g.count));
	const range = (n) => [...Array(n).keys()];
	const money = (bn) => (bn >= 1000 ? `US$${(bn / 1000).toFixed(1)}tn` : `US$${bn}bn`);
</script>

<svg width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute">
	<!-- Recolour the ink without flattening the drawing. feFlood + feComposite
	     (the TopProducers logo trick) fills every non-transparent pixel, which
	     turns line art into a solid blob. This maps luminance instead: dark
	     strokes become care-700, light interiors stay light, alpha untouched —
	     so the wheat and the bed still read as drawings. -->
	<filter id="cbs-care-tint" color-interpolation-filters="sRGB">
		<feColorMatrix
			type="matrix"
			values="0.0725 0.2440 0.0246 0 0.6588
			        0.1367 0.4600 0.0464 0 0.3569
			        0.1976 0.6647 0.0671 0 0.0706
			        0      0      0      1 0"
		/>
	</filter>
</svg>

{#if heading}<h3 class="cbs-heading">{heading}</h3>{/if}

<div class="cbs">
	<div class="cbs-side">
		<p class="cbs-label">One year of military spending</p>
		<div class="cbs-grid" style:--cols={COLS}>
			{#each range(YEAR) as i}
				<span class="cbs-cell">
					<img class="cbs-ic" src="{base}/illustrations/items/jet.webp" alt={i === 0 ? 'fighter jet' : ''} aria-hidden={i > 0} />
				</span>
			{/each}
		</div>
		<p class="cbs-note">100 jets = 100% &middot; {money(Math.round(WORLD_BN))} &middot; SIPRI, 2025</p>
	</div>

	<div class="cbs-side">
		<p class="cbs-label">{goal.goal} &middot; <span class="cbs-pct">{goal.pct}%</span></p>
		<div class="cbs-grid" style:--cols={COLS}>
			{#each range(MAX_CELLS) as i}
				{@const swapped = i < goal.count}
				{@const extra = i >= YEAR}
				<span class="cbs-cell" class:spacer={extra && !swapped} style:--d="{Math.round(jitter(i) * 420)}ms">
					{#if !extra}
						<img class="cbs-ic cbs-jet" class:hidden={swapped} src="{base}/illustrations/items/jet.webp" alt="" aria-hidden="true" />
					{/if}
					<span class="cbs-ic cbs-alt" class:hidden={!swapped}>
						{#if goal.icon.img}
							<img class="cbs-ic" src={goal.icon.img} alt={i === 0 ? goal.icon.alt : ''} aria-hidden={i > 0} />
						{:else}
							<svg class="cbs-ic" viewBox="0 0 24 24" role="img" aria-label={i === 0 ? goal.icon.alt : null} aria-hidden={i > 0}>
								<path d={GLYPH[goal.icon.glyph]} fill="none" stroke="var(--color-care-700)" stroke-width="1.6" stroke-linecap="round" />
							</svg>
						{/if}
					</span>
				</span>
			{/each}
		</div>
		<p class="cbs-note">
			{goal.count}
			{goal.icon.alt} &middot; {money(goal.costBn)} &middot; {goal.timeframe} &middot; {goal.source}
			{#if goal.count > YEAR}<strong> — more than a whole year of spending.</strong>{/if}
		</p>
	</div>
</div>

<p class="cbs-key">One icon = 1 per cent of a year of world military spending, about US${PER_ICON_BN.toFixed(1)}&nbsp;billion. Climate and schooling use placeholder glyphs until the illustrated icons are drawn.</p>

<style>
	.cbs-heading {
		margin: 0 0 0.75rem;
		font-size: var(--text-h2);
	}
	.cbs {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: clamp(1.25rem, 3vw, 2.5rem);
		align-items: start;
	}
	.cbs-side {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		min-width: 0;
	}
	/* Enlarged at APWLD's request (final inputs, Nov 2026) — these two labels
	   are the headings of the comparison, not captions. */
	.cbs-label {
		margin: 0;
		font-family: var(--font-mono);
		font-size: clamp(0.875rem, 1.3vw, 1.0625rem);
		font-weight: 700;
		line-height: 1.3;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--color-slate);
	}
	.cbs-pct {
		color: var(--color-care-700);
	}
	.cbs-grid {
		display: grid;
		grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
		gap: 2px;
	}
	.cbs-cell {
		position: relative;
		display: block;
		aspect-ratio: 1;
	}
	.cbs-ic {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	/* Both states occupy the cell; only opacity changes, so nothing reflows as a
	   step advances. The per-cell delay is hashed from the index (jitter), so the
	   scatter is identical on server and client. */
	.cbs-jet,
	.cbs-alt {
		position: absolute;
		inset: 0;
		transition: opacity 420ms ease var(--d, 0ms);
	}
	.cbs-jet {
		opacity: 0.3;
	}
	/* Reserved cells past the current state: they hold the grid's height so the
	   sticky graphic never changes size, but show nothing. */
	.cbs-cell.spacer {
		visibility: hidden;
	}
	/* Drawn items are black line art; tinting by their own alpha puts them in the
	   care register alongside the placeholder glyphs, so a swapped cell always
	   reads as "bought instead" whichever kind of icon it holds. */
	.cbs-alt img {
		filter: url(#cbs-care-tint);
	}
	.cbs-alt {
		opacity: 1;
	}
	.cbs-jet.hidden,
	.cbs-alt.hidden {
		opacity: 0;
	}
	.cbs-note,
	.cbs-key {
		margin: 0;
		font-size: 0.8125rem;
		color: var(--color-slate);
	}
	.cbs-key {
		margin-top: 0.75rem;
	}
	@media (max-width: 560px) {
		.cbs {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	/* app.css zeroes transitions under prefers-reduced-motion, and Scrolly holds
	   `stage` at null there, so the grid simply renders its final state. */
</style>
