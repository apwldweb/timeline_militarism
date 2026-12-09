<script>
	import { base } from '$app/paths';
	// Beat 4 — the three community case studies as a map-driven scrolly.
	// A full-viewport sticky MapLibre map of the Asia-Pacific carries three
	// circular markers holding cropped illustrations. Scrolling expands each
	// circle (clip-path) into its full scene illustration while the case's
	// body text passes over it in cards, then collapses back to the map for
	// the next case. Mirrors HeroScene's sticky-scene + step-track pattern.
	//
	// Progressive enhancement: the animated scene only exists after JS runs,
	// motion is allowed AND the basemap style loads (`enhanced`). SSR / no-JS /
	// prefers-reduced-motion / WebGL-or-tile failure all render the static
	// fallback — thumb row + each case as a plain readable document. The
	// expand/collapse IS the experience here, so reduced motion opts out of
	// the map entirely (also saving the ~250KB maplibre chunk).
	import { onDestroy, tick } from 'svelte';
	import { inview } from '$lib/actions/inview';
	import { prefersReducedMotion } from '$lib/stores/scroll';
	import RichText from './RichText.svelte';

	let { cases = [] } = $props();

	// Code-side metadata indexed to copy.cases order (Myanmar, West Papua, NMI).
	// All three now have delivered scene art; NMI's arrived Sep 2026, retiring
	// the hero-cutout stopgap that stood in for it.
	const META = [
		{
			lngLat: [97.0, 20.6],
			thumb: base + '/illustrations/cases/pao-thumb-512.webp',
			full: 'pao-full',
			alt: 'A Pa-O health worker unpacks a box of medicine bottles while soldiers stop a motorbike at a checkpoint outside her window.'
		},
		{
			lngLat: [136.6, -3.4],
			thumb: base + '/illustrations/cases/westpapua-thumb-512.webp',
			full: 'westpapua-full',
			alt: 'Two Papuan women carrying bags and a jerrycan stand before a barbed-wire fence with a NO ENTRY sign, a watchtower and mine trucks beyond.'
		},
		{
			lngLat: [145.75, 15.2],
			thumb: base + '/illustrations/cases/nmi-thumb-512.webp',
			full: 'nmi-full',
			alt: 'A Chamorro woman with a flower in her hair speaks into a microphone at a protest; behind her a crowd holds placards and a banner, with warships on the horizon and fighter jets overhead.'
		}
	];
	const BOUNDS = [
		[90, -12],
		[150, 24]
	];
	const STYLE_URL = 'https://basemaps.cartocdn.com/gl/dark-matter-nolabels-gl-style/style.json';
	// No-key alternate if CARTO ever objects: https://tiles.openfreemap.org/styles/dark

	// Body text is chunked in code — copy.json stays untouched (doc-driven).
	// One card per block; RichText handles bold/quotes per chunk.
	const chunks = (body = '') =>
		body
			.split(/\n{2,}/)
			.map((b) => b.trim())
			.filter(Boolean);
	// APWLD asked for each story to open on its testimony, sitting with the
	// story's title: block quotes are lifted out of the body (wherever the doc
	// places them) into the intro card; the rest follows in doc order.
	const isQuote = (chunk) => chunk.split('\n').every((l) => /^>/.test(l));
	const quotesOf = (body) => chunks(body).filter(isQuote);
	const proseOf = (body) => chunks(body).filter((c) => !isQuote(c));

	let booting = $state(false); // init started → scene container rendered (hidden)
	let enhanced = $state(false); // map style loaded → animated scene active
	let activeCase = $state(null); // null | index into cases
	let expanded = $state(false); // overlay blown up to full viewport
	let anchor = $state({ x: 0, y: 0 }); // clip-path origin within the sticky box

	let sectionEl, stickyEl, mapEl; // plain DOM refs
	let map = null; // NEVER $state — proxying breaks maplibre internals
	let markerEls = [];
	let initStarted = false;

	function measureAnchor(i) {
		const r = markerEls[i]?.getBoundingClientRect();
		const s = stickyEl?.getBoundingClientRect();
		if (r && s) anchor = { x: r.left + r.width / 2 - s.left, y: r.top + r.height / 2 - s.top };
	}

	// One atomic setter for the step sentinels. Anchor is measured BEFORE
	// `expanded` flips (with a frame in between) so the clip transition
	// originates at the marker.
	function setStep(i, exp) {
		if ($prefersReducedMotion) return;
		if (i !== null && i !== activeCase) measureAnchor(i);
		activeCase = i;
		requestAnimationFrame(() => (expanded = exp && i !== null));
	}

	const trig = (i, exp) => ({
		rootMargin: '-45% 0px -45% 0px',
		onChange: (v) => v && setStep(i, exp)
	});

	async function init() {
		if (initStarted || typeof window === 'undefined' || $prefersReducedMotion) return;
		initStarted = true;
		try {
			const [{ default: maplibregl }] = await Promise.all([
				import('maplibre-gl'),
				import('maplibre-gl/dist/maplibre-gl.css')
			]);
			// Render the (hidden) scene container so maplibre has a real,
			// laid-out element to mount into; fallback stays visible until load.
			booting = true;
			await tick();
			map = new maplibregl.Map({
				container: mapEl,
				style: STYLE_URL,
				bounds: BOUNDS,
				fitBoundsOptions: { padding: { top: 72, bottom: 96, left: 48, right: 48 } },
				interactive: false,
				attributionControl: { compact: true },
				fadeDuration: 150
			});
			META.forEach((m, i) => {
				new maplibregl.Marker({ element: buildMarkerEl(i) }).setLngLat(m.lngLat).addTo(map);
			});
			map.on('load', () => {
				enhanced = true;
				// The container only had layout while hidden behind the fallback if
				// dimensions changed — settle both camera and marker projection.
				requestAnimationFrame(() => {
					map?.resize();
					map?.fitBounds(BOUNDS, {
						padding: { top: 72, bottom: 96, left: 48, right: 48 },
						duration: 0
					});
				});
			});
			map.on('moveend', () => activeCase !== null && measureAnchor(activeCase));
			map.on('error', (e) => console.warn('basemap:', e?.error?.message ?? e));
		} catch (err) {
			console.warn('CaseMap: map unavailable, keeping static fallback.', err);
		}
	}

	function buildMarkerEl(i) {
		const btn = document.createElement('button');
		btn.type = 'button';
		btn.className = 'cm-marker';
		btn.setAttribute('aria-label', `${cases[i].country} — jump to this story`);
		btn.addEventListener('click', () =>
			document.getElementById(`case-intro-${i}`)?.scrollIntoView({ block: 'center' })
		);
		const img = document.createElement('img');
		img.src = META[i].thumb;
		img.alt = '';
		img.width = 512;
		img.height = 512;
		img.loading = 'lazy';
		const label = document.createElement('span');
		label.className = 'cm-marker-label';
		label.textContent = cases[i].country;
		btn.append(img, label);
		markerEls[i] = btn;
		return btn;
	}

	function onResize() {
		if (activeCase !== null) measureAnchor(activeCase);
	}

	onDestroy(() => map?.remove());

	const fullSrcset = (slug) =>
		`${base}/illustrations/cases/${slug}-900.webp 900w, ${base}/illustrations/cases/${slug}-1800.webp 1800w`;
</script>

<svelte:window on:resize={onResize} />

<section
	class="case-map"
	bind:this={sectionEl}
	use:inview={{ rootMargin: '150% 0px 150% 0px', once: true, onChange: (v) => v && init() }}
>
	{#if booting}
	<div class="cm-scene" class:ready={enhanced}>
		<div class="cm-sticky" bind:this={stickyEl}>
			<div class="cm-map" bind:this={mapEl} class:dimmed={expanded}></div>
			{#if activeCase !== null}
				{#key activeCase}
					<div
						class="cm-overlay"
						class:open={expanded}
						style:--ax="{anchor.x}px"
						style:--ay="{anchor.y}px"
						role="img"
						aria-label={META[activeCase].alt}
						ontransitionend={(e) => {
							// Collapse finished → remove the overlay entirely so the
							// marker's thumb circle shows again (the 44px clip would
							// otherwise show an arbitrary region of the full image).
							if (e.propertyName === 'clip-path' && !expanded) activeCase = null;
						}}
					>
						<img
							class="cm-cover"
							src="{base}/illustrations/cases/{META[activeCase].full}-1800.webp"
							srcset={fullSrcset(META[activeCase].full)}
							sizes="100vw"
							alt=""
							decoding="async"
						/>
					</div>
				{/key}
			{/if}
		</div>

		{#if enhanced}
			<div class="cm-flow">
				<div id="case-map-top" class="cm-reset" use:inview={trig(null, false)}></div>
				{#each cases as c, i}
					<div id="case-intro-{i}" class="cm-step intro" use:inview={trig(i, true)}>
						<article class="cm-card">
							<p class="cm-eyebrow"><strong>{c.country}</strong> · {c.place}</p>
							<p class="cm-stat">{c.stat}</p>
							{#each quotesOf(c.body) as q}<RichText md={q} />{/each}
							<button
								type="button"
								class="cm-back"
								onclick={() =>
									document.getElementById('case-map-top')?.scrollIntoView({ block: 'center' })}
								>↑ Back to the map</button
							>
						</article>
					</div>
					{#each proseOf(c.body) as chunk}
						<div class="cm-step" use:inview={trig(i, true)}>
							<article class="cm-card"><RichText md={chunk} /></article>
						</div>
					{/each}
					<div class="cm-interlude" use:inview={trig(i, false)} aria-hidden="true"></div>
				{/each}
				<div class="cm-reset" use:inview={trig(null, false)}></div>
			</div>
		{/if}
	</div>
	{/if}
	{#if !enhanced}
		<!-- Static fallback: SSR / no-JS / reduced motion / map failure. -->
		<div class="cm-fallback mx-auto max-w-prose px-6">
			<ul class="cm-thumb-row" role="list">
				{#each cases as c, i}
					<li>
						<img src={META[i].thumb} alt="" width="512" height="512" loading="lazy" />
						<span>{c.country}</span>
					</li>
				{/each}
			</ul>
			{#each cases as c}
				<article class="cm-fallback-case">
					<h3><strong>{c.country}</strong> — {c.place}</h3>
					<p class="cm-stat">{c.stat}</p>
					{#each quotesOf(c.body) as q}<RichText md={q} />{/each}
					<RichText md={proseOf(c.body).join('\n\n')} />
				</article>
			{/each}
		</div>
	{/if}
</section>

<style>
	/* Same Safari rule as HeroScene: no transform/filter/overflow on the
	   section or its ancestors, or the sticky box loses its pin. */
	.case-map {
		position: relative;
	}

	/* While booting (map still loading), the scene exists with real layout so
	   maplibre can measure it, but out of sight behind the visible fallback. */
	.cm-scene:not(.ready) {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100svh;
		overflow: hidden;
		opacity: 0;
		pointer-events: none;
	}

	.cm-sticky {
		position: sticky;
		top: 0;
		height: 100vh;
		height: 100svh;
		overflow: hidden;
		background: var(--color-mil-950);
	}
	.cm-map {
		position: absolute;
		inset: 0;
		transition: opacity 400ms ease;
	}
	.cm-map.dimmed {
		opacity: 0.55;
	}

	/* Marker circles live inside maplibre-managed elements → global styles. */
	:global(.cm-marker) {
		width: 88px;
		background: none;
		border: 0;
		padding: 0;
		cursor: pointer;
		display: block;
	}
	:global(.cm-marker img) {
		width: 100%;
		height: auto;
		aspect-ratio: 1;
		border-radius: 50%;
		object-fit: cover;
		border: 3px solid var(--color-care-400);
		box-shadow:
			0 0 0 4px rgb(22 27 24 / 0.6),
			0 8px 24px rgb(0 0 0 / 0.5);
		background: var(--color-paper);
	}
	:global(.cm-marker-label) {
		display: block;
		margin-top: 0.4rem;
		font-family: var(--font-mono);
		font-size: 0.72rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		text-align: center;
		color: var(--color-mil-100);
		text-shadow: 0 1px 4px rgb(0 0 0 / 0.8);
	}
	@media (max-width: 480px) {
		:global(.cm-marker) {
			width: 64px;
		}
	}

	/* Expanding illustration overlay — clip-path circle anchored at the
	   active marker. Two circle() lengths interpolate natively. */
	.cm-overlay {
		position: absolute;
		inset: 0;
		z-index: 5;
		pointer-events: none;
		background: var(--color-mil-950);
		clip-path: circle(44px at var(--ax) var(--ay));
		transition: clip-path 600ms cubic-bezier(0.4, 0, 0.2, 1);
	}
	.cm-overlay.open {
		/* 142vmax reaches every corner from any origin point */
		clip-path: circle(142vmax at var(--ax) var(--ay));
	}
	.cm-cover {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	/* Step track above the sticky scene. */
	.cm-flow {
		position: relative;
		z-index: 10;
	}
	.cm-reset {
		height: 60svh;
	}
	.cm-interlude {
		height: 55svh;
	}
	.cm-step {
		min-height: 70svh;
		display: grid;
		align-items: end;
		padding: 0 1rem max(2rem, env(safe-area-inset-bottom));
	}
	.cm-step.intro {
		min-height: 100svh;
	}

	.cm-card {
		width: min(100%, 38ch);
		margin-inline: auto;
		padding: 0.75rem 1.4rem;
		background: color-mix(in srgb, var(--color-paper) 94%, transparent);
		backdrop-filter: blur(4px);
		-webkit-backdrop-filter: blur(4px);
		border-left: 3px solid var(--color-care-500);
		border-radius: 2px;
		box-shadow: 0 12px 32px rgb(0 0 0 / 0.35);
		color: var(--color-ink);
	}
	@supports not (background: color-mix(in srgb, red 50%, transparent)) {
		.cm-card {
			background: var(--color-paper);
		}
	}
	.cm-card :global(p) {
		margin-block: 0.8em;
	}
	.cm-card :global(strong) {
		font-weight: 650;
	}
	.cm-card :global(em) {
		font-style: italic;
	}

	.cm-back {
		margin-top: 1rem;
		align-self: start;
		border: 1px solid currentColor;
		border-radius: 2px;
		padding: 0.35rem 0.7rem;
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 0.72rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		background: none;
		color: inherit;
		opacity: 0.7;
		cursor: pointer;
	}
	.cm-back:hover,
	.cm-back:focus-visible {
		opacity: 1;
	}

	.cm-eyebrow {
		font-family: var(--font-mono);
		font-size: var(--text-eyebrow);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--color-slate);
	}
	.cm-eyebrow strong {
		font-weight: 700;
		color: var(--color-ink);
	}
	.cm-stat {
		font-family: var(--font-display);
		font-size: clamp(1.35rem, 2.2vw, 1.75rem);
		line-height: 1.2;
		margin-top: 0.375rem;
	}

	@media (min-width: 1024px) {
		.cm-step {
			align-items: center;
			padding: 0 clamp(2rem, 8vw, 8rem);
		}
		/* Subjects sit left in all three artworks — keep cards right. */
		.cm-card {
			margin-inline: auto 0;
		}
	}

	/* Static fallback */
	.cm-fallback {
		padding-block: var(--spacing-step);
	}
	.cm-thumb-row {
		display: flex;
		gap: 1.5rem;
		justify-content: center;
		margin-bottom: var(--spacing-step);
		flex-wrap: wrap;
	}
	.cm-thumb-row li {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}
	.cm-thumb-row img {
		width: 96px;
		height: 96px;
		border-radius: 50%;
		object-fit: cover;
		border: 3px solid var(--color-care-400);
	}
	.cm-thumb-row span {
		font-family: var(--font-mono);
		font-weight: 700;
		font-size: 0.72rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--color-mil-100);
	}
	.cm-fallback-case {
		margin-block: var(--spacing-step);
	}
	.cm-fallback-case h3 {
		font-size: var(--text-h2);
		margin-bottom: 0.25rem;
	}
	.cm-fallback-case .cm-stat {
		color: var(--color-care-300);
		margin-bottom: 1rem;
	}

	@media (prefers-reduced-motion: reduce) {
		.cm-overlay,
		.cm-map {
			transition: none;
		}
	}
</style>
