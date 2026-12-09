<script>
	// Sticky-graphic scrollytelling controller (DESIGN-SYSTEM §3.2). On lg+ the
	// `graphic` snippet pins to one side (sticky, full-height) while <Step> blocks
	// scroll past in the other column; each step reports itself active via an
	// IntersectionObserver and the graphic re-renders for that stage. Below lg it
	// collapses to stacked: graphic on top, steps below (§3.2 "never side-by-side
	// below 768px").
	//
	// Progressive-enhancement contract: `active` starts null and the graphic is
	// expected to render its COMPLETE state for null — so SSR, no-JS and
	// prefers-reduced-motion all show the finished graphic with the steps as plain
	// prose. Steps only drive staged reveals once JS runs and motion is allowed.
	import { setContext } from 'svelte';
	import { prefersReducedMotion } from '$lib/stores/scroll';

	// `wide`: keep the sticky-behind layout at every width instead of splitting
	// into two columns at lg (DESIGN-SYSTEM §3.2 pattern 2, as used by the river
	// spine and the Beat 4 case scenes). For graphics that need the full measure —
	// the Beat 3 icon grids only read at 100 icons if they get it.
	let { graphic, children, wide = false } = $props();

	let active = $state(null);

	// Steps call this on enter; ignored under reduced motion so the graphic stays
	// in its complete (null) state.
	setContext('scrolly', {
		setActive: (i) => {
			if (!$prefersReducedMotion) active = i;
		}
	});
</script>

<div class="scrolly" class:wide>
	<div class="scrolly-graphic">
		<div class="scrolly-graphic-inner">
			{@render graphic(active)}
		</div>
	</div>
	<div class="scrolly-steps">
		{@render children()}
	</div>
</div>

<style>
	.scrolly {
		position: relative;
	}
	.scrolly-graphic-inner {
		width: 100%;
	}
	/* Mobile / no-JS: graphic pins to the top of the viewport and the steps
	   scroll over it as cards (Step.svelte gives them a paper card background
	   below lg). Without JS the graphic simply stays pinned while the steps
	   read as plain prose — nothing depends on script. */
	.scrolly-graphic {
		position: sticky;
		top: 0;
		z-index: 0;
		margin-inline: auto;
		max-width: 48rem;
		padding: 0.75rem 1.5rem 0.25rem;
	}
	.scrolly-steps {
		position: relative;
		z-index: 10;
		margin-top: var(--spacing-step);
	}

	.scrolly.wide .scrolly-graphic {
		max-width: 72rem;
		/* The whole graphic — headline included — has to sit inside one screen,
		   or pinning it at the top just hides its lower half. */
		max-height: 100svh;
		overflow: clip;
	}
	/* One screen per step: the graphic fills the viewport, so a step that is
	   shorter than it would let two steps share a screen. Scoped to `wide` —
	   Beat 2's split-column scrolly keeps its own shorter steps. */
	.scrolly.wide .scrolly-steps :global(.step) {
		min-height: 100svh;
	}
	/* Steps stay a centred card floating over the full-width graphic at every
	   width, rather than widening to the container as they would at lg. */
	.scrolly.wide .scrolly-steps :global(.step-card) {
		width: min(100%, 34rem);
		margin-inline: auto;
	}

	@media (min-width: 1024px) {
		.scrolly:not(.wide) {
			display: grid;
			grid-template-columns: 1fr 1fr;
			gap: clamp(2rem, 5vw, 5rem);
			align-items: start;
			padding-inline: 1.5rem;
		}
		.scrolly:not(.wide) .scrolly-graphic {
			height: 100vh;
			display: flex;
			align-items: center;
			max-width: none;
			padding: 0;
		}
		.scrolly:not(.wide) .scrolly-steps {
			margin-top: 0;
		}
	}
</style>
