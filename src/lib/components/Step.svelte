<script>
	// One scroll step inside <Scrolly>. Reports itself active to the parent when
	// it reaches the middle of the viewport (rootMargin pulls the trigger band to
	// the centre band). Each step needs enough height for the pinned graphic to
	// settle between changes (DESIGN-SYSTEM §2.3 — min ~60vh per step).
	import { getContext } from 'svelte';
	import { inview } from '$lib/actions/inview';

	let { index, children } = $props();
	const ctx = getContext('scrolly');
</script>

<div
	class="step"
	use:inview={{
		threshold: 0,
		rootMargin: '-45% 0px -45% 0px',
		onChange: (v) => v && ctx?.setActive(index)
	}}
>
	<div class="step-card">
		{@render children()}
	</div>
</div>

<style>
	.step {
		min-height: 70vh;
		display: flex;
		align-items: center;
	}
	.step:first-child {
		min-height: 50vh;
	}
	/* Top-aligned and shorter: centring a short final step inside 60vh left a
	   half-viewport gap before the source line, which a reviewer read as
	   inconsistent spacing / a missing graph. */
	.step:last-child {
		min-height: 38vh;
		align-items: start;
	}
	/* Card framing at every width. The comment here used to promise protection
	   "if they ever overlap a graphic on intermediate widths", but the paper
	   background was scoped to <=1023px — so the one band where labels do bleed
	   across had none. Kept lighter above lg, where the two columns are apart. */
	.step-card {
		width: 100%;
		padding-block: 0.25rem;
		padding-inline: 0.75rem;
		background: color-mix(in srgb, var(--color-paper) 88%, transparent);
		backdrop-filter: blur(2px);
		-webkit-backdrop-filter: blur(2px);
		border-radius: 2px;
	}

	/* Below lg the graphic is pinned behind (Scrolly.svelte), so each step
	   becomes a paper card that stays legible as it scrolls over the chart. */
	@media (max-width: 1023px) {
		.step {
			padding-inline: 1rem;
		}
		.step-card {
			width: min(100%, 34rem);
			margin-inline: auto;
			padding-block: 0.5rem;
			background: color-mix(in srgb, var(--color-paper) 94%, transparent);
			backdrop-filter: blur(3px);
			-webkit-backdrop-filter: blur(3px);
			border-left: 3px solid var(--color-care-500);
			border-radius: 2px;
			box-shadow: 0 10px 28px rgb(17 20 15 / 0.15);
		}
		@supports not (background: color-mix(in srgb, red 50%, transparent)) {
			.step-card {
				background: var(--color-paper);
			}
		}
	}
</style>
