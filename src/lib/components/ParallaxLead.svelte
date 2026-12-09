<script>
	// Section-transition treatment: a beat's lead sentence floats over the
	// artwork that closes the previous beat, drifting slightly faster than the
	// scroll (a touch of parallax) so it reads as a plane above the image.
	// The artwork itself is passed through as children (Figure/LayeredFigure),
	// untouched. SSR / no-JS / reduced-motion show the text centred and static.
	import { onMount } from 'svelte';
	import RichText from './RichText.svelte';
	import { inview } from '$lib/actions/inview';
	import { trackProgress, prefersReducedMotion } from '$lib/stores/scroll';

	// placement="above" sets the line over the artwork instead of on it, for
	// art whose centre carries meaning (APWLD asked for the hands map to show
	// clearly). It keeps the same type and reveal, without the parallax.
	let { lead = '', drift = 50, placement = 'over', children } = $props();
	const above = $derived(placement === 'above');

	let progress = $state(0.5); // 0.5 → zero offset for SSR/no-JS
	const onProgress = (p) => {
		if (!$prefersReducedMotion) progress = p;
	};

	const offset = $derived(above ? 0 : (progress - 0.5) * -drift);

	// Sequenced reveal: show the illustration first, then bring the headline in
	// once the artwork has scrolled into view. Only take control when JS is
	// running and motion is allowed — SSR / no-JS / reduced-motion keep the
	// headline visible from the start (progressive enhancement).
	let enhanced = $state(false);
	let revealed = $state(false);
	const headlineHidden = $derived(enhanced && !revealed);

	onMount(() => {
		if (!$prefersReducedMotion) enhanced = true;
	});

	const onReveal = (v) => {
		if (v) revealed = true;
	};
</script>

<div
	class="parallax-lead"
	use:trackProgress={onProgress}
	use:inview={{ rootMargin: '-30% 0px -30% 0px', once: true, onChange: onReveal }}
>
	{#if !above}{@render children()}{/if}
	<div class="lead-overlay" class:above style:transform="translate3d(0, {offset}px, 0)">
		<div class="lead-text" class:hidden={headlineHidden}>
			<RichText md={lead} />
		</div>
	</div>
	{#if above}{@render children()}{/if}
</div>

<style>
	.parallax-lead {
		position: relative;
	}
	.lead-overlay {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 1.5rem;
		pointer-events: none;
	}
	.lead-overlay.above {
		position: static;
		padding: 0 1.5rem clamp(1.5rem, 4vh, 2.5rem);
	}
	.lead-overlay.above .lead-text {
		max-width: 30ch;
		padding: 0;
		background: none;
		backdrop-filter: none;
		-webkit-backdrop-filter: none;
		box-shadow: none;
	}
	.lead-text {
		max-width: 26ch;
		text-align: center;
		font-family: var(--font-display);
		font-size: clamp(1.5rem, 3vw, 2.5rem);
		line-height: 1.25;
		font-weight: 500;
		letter-spacing: -0.01em;
		color: var(--color-ink);
		/* Translucent blurred panel: the line stays readable while the
		   illustration behind it shows through the frosted glass. */
		padding: 0.85em 1.1em;
		border-radius: 0.5rem;
		background: color-mix(in srgb, var(--color-paper) 22%, transparent);
		backdrop-filter: blur(6px) saturate(1.05);
		-webkit-backdrop-filter: blur(6px) saturate(1.05);
		box-shadow: 0 10px 34px rgb(17 20 15 / 0.14);
		/* Reveal transition: the headline eases up + in once the artwork is in
		   view. Slight delay so the illustration registers first. */
		opacity: 1;
		transform: translateY(0);
		transition:
			opacity 650ms ease 200ms,
			transform 650ms ease 200ms;
	}
	.lead-text.hidden {
		opacity: 0;
		transform: translateY(1rem);
	}
	/* No backdrop-filter (or no color-mix): lean on a more opaque paper panel. */
	@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
		.lead-text {
			background: color-mix(in srgb, var(--color-paper) 90%, transparent);
		}
	}
	@supports not (background: color-mix(in srgb, red 50%, transparent)) {
		.lead-text {
			background: rgb(247 245 240 / 0.88);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.lead-overlay {
			transform: none !important;
		}
		.lead-text {
			opacity: 1 !important;
			transform: none !important;
			transition: none !important;
		}
	}
</style>
