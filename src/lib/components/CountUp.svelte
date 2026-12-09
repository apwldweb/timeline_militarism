<script>
	// Scroll-triggered number animation (DESIGN-SYSTEM §6.2). Counts from `from`
	// to `to` the first time it enters view, once. SSR and the no-JS baseline
	// render the final value, so nothing is lost without JS; `prefers-reduced-
	// motion` also shows the final value immediately (§6.4). Renders inline so
	// it can sit inside a sentence in the prose.
	import { inview } from '$lib/actions/inview';
	import { prefersReducedMotion } from '$lib/stores/scroll';

	let {
		to,
		from = 0,
		duration = 1600,
		decimals = 0,
		prefix = '',
		suffix = '',
		locale = 'en-US'
	} = $props();

	const fmt = (n) =>
		prefix +
		n.toLocaleString(locale, {
			minimumFractionDigits: decimals,
			maximumFractionDigits: decimals
		}) +
		suffix;

	// Start showing the final value: correct for SSR, no-JS and reduced motion.
	let display = $state(fmt(to));
	let played = false;

	// On the client (motion allowed) hold at the start value until it scrolls in.
	$effect(() => {
		if (!$prefersReducedMotion && !played) display = fmt(from);
	});

	function play() {
		if (played) return;
		played = true;
		if ($prefersReducedMotion) {
			display = fmt(to);
			return;
		}
		const start = performance.now();
		const tick = (now) => {
			const t = Math.min(1, (now - start) / duration);
			const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic — fast then settles
			display = fmt(from + (to - from) * eased);
			if (t < 1) requestAnimationFrame(tick);
			else display = fmt(to);
		};
		requestAnimationFrame(tick);
	}
</script>

<span
	class="font-semibold tabular-nums"
	use:inview={{ once: true, threshold: 0.6, onChange: (v) => v && play() }}>{display}</span
>
