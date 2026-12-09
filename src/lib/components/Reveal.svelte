<script>
	// Generic in-view reveal for charts, figures and stat groups — the fade/rise
	// that stands in for "line-draw on enter" (DESIGN-SYSTEM §6.2). Content is
	// rendered complete (SSR + no-JS show it fully); JS only adds the entrance.
	// Honours prefers-reduced-motion by skipping the transition (§6.4).
	import { inview } from '$lib/actions/inview';
	import { prefersReducedMotion } from '$lib/stores/scroll';

	let { y = 16, duration = 700, threshold = 0.2, children } = $props();

	// Visible by default → correct without JS and during SSR.
	let shown = $state(true);

	// On the client, hide first (only if motion is allowed) so it can rise in.
	$effect(() => {
		if (!$prefersReducedMotion) shown = false;
	});

	const animate = $derived(!$prefersReducedMotion);
</script>

<div
	class="reveal"
	class:shown
	style:--reveal-y="{y}px"
	style:--reveal-duration="{duration}ms"
	style:transition={animate ? null : 'none'}
	use:inview={{ once: true, threshold, onChange: (v) => v && (shown = true) }}
>
	{@render children()}
</div>

<style>
	.reveal {
		opacity: 1;
		transform: none;
		transition:
			opacity var(--reveal-duration) ease-out,
			transform var(--reveal-duration) ease-out;
	}
	.reveal:not(.shown) {
		opacity: 0;
		transform: translateY(var(--reveal-y));
	}
	@media (prefers-reduced-motion: reduce) {
		.reveal {
			opacity: 1 !important;
			transform: none !important;
			transition: none !important;
		}
	}
</style>
