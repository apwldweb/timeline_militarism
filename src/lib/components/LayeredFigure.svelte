<script>
	// Figure whose registered illustration layers build in one after another
	// when scrolled into view (map → strings → weapons → hands, etc.). Same
	// progressive-enhancement contract as Reveal: SSR / no-JS render the
	// complete composite, the client hides the layers only when motion is
	// allowed, and prefers-reduced-motion always sees the finished image.
	import { inview } from '$lib/actions/inview';
	import { prefersReducedMotion } from '$lib/stores/scroll';

	let {
		layers = [], // paint order: [{ src, srcset }]
		aspect, // e.g. '3500 / 2474'
		alt,
		caption = '',
		stagger = 350, // ms between layer fades
		sizes = '(min-width: 1280px) 1104px, 100vw',
		wide = true
	} = $props();

	let shown = $state(true); // complete by default (SSR / no-JS)

	$effect(() => {
		if (!$prefersReducedMotion) shown = false;
	});
</script>

<figure class="my-[var(--spacing-step)] mx-auto px-6 {wide ? 'max-w-6xl' : 'max-w-3xl'}">
	<div
		class="layered"
		class:shown
		role="img"
		aria-label={alt}
		style:aspect-ratio={aspect}
		style:--stagger="{stagger}ms"
		use:inview={{ once: true, threshold: 0.35, onChange: (v) => v && (shown = true) }}
	>
		{#each layers as layer, i}
			<img
				src={layer.src}
				srcset={layer.srcset}
				{sizes}
				alt=""
				loading="lazy"
				decoding="async"
				style:--i={i}
			/>
		{/each}
	</div>
	{#if caption}
		<figcaption class="mx-auto mt-3 max-w-prose px-6 text-sm text-slate">{caption}</figcaption>
	{/if}
</figure>

<style>
	.layered {
		position: relative;
	}
	.layered img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		opacity: 1;
		transition: opacity 500ms ease;
		transition-delay: calc(var(--i) * var(--stagger, 350ms));
	}
	.layered:not(.shown) img {
		opacity: 0;
		transition: none;
	}
	@media (prefers-reduced-motion: reduce) {
		.layered img {
			opacity: 1 !important;
			transition: none !important;
		}
	}
</style>
