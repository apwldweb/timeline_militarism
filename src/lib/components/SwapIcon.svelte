<script>
	// Beat 3 icon-swap (DESIGN-SYSTEM §4, §6.2): a militarised glyph (green) that
	// crossfades to its care counterpart (orange) when it scrolls into view —
	// "a missile is also a clinic forgone". One change per step. SSR / no-JS /
	// prefers-reduced-motion render the resolved care icon (§6.4); meaning also
	// lives in the visible labels, so nothing is carried by motion alone.
	import { inview } from '$lib/actions/inview';
	import { prefersReducedMotion } from '$lib/stores/scroll';

	let { from, to, labelFrom = '', labelTo = '', delay = 0 } = $props();

	// 24×24 glyph registry — simple, greyscale-legible silhouettes.
	const icons = {
		missile: 'M12 2c2.2 1.8 3 4.5 3 8v6h-6v-6c0-3.5.8-6.2 3-8ZM9 16l-2 4 2-1 1 2 1-2 1 2 1-2 2 1-2-4ZM12 6.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z',
		grain: 'M12 3v18M12 7c-2-1-4-1-5 0 1 2 3 2 5 1Zm0 0c2-1 4-1 5 0-1 2-3 2-5 1Zm0 4c-2-1-4-1-5 0 1 2 3 2 5 1Zm0 0c2-1 4-1 5 0-1 2-3 2-5 1Zm0 4c-2-1-4-1-5 0 1 2 3 2 5 1Zm0 0c2-1 4-1 5 0-1 2-3 2-5 1Z',
		jet: 'M2 13l9-2 3-8 2 0-1 8 5 2v2l-6-1-2 5h2v2l-4-1-4 1v-2h2l-2-5-6 1Z',
		book: 'M3 5c3-1 6-1 9 1 3-2 6-2 9-1v13c-3-1-6-1-9 1-3-2-6-2-9-1Zm9 1v13',
		tank: 'M3 16h18v3H3Zm2-4h12v4H5Zm5-3h6l1 3H9Zm7 1h4v2h-4ZM5 19a1 1 0 1 0 0 .01ZM9 19a1 1 0 1 0 0 .01ZM13 19a1 1 0 1 0 0 .01ZM17 19a1 1 0 1 0 0 .01Z',
		bed: 'M3 8v11M3 12h11v6M14 18V12a4 4 0 0 1 4 0v6M3 18h18M9 9.5h1.5M9.75 8.75v1.5',
		warship: 'M3 16h18l-2 4H5ZM6 16V9h9l3 4v3M9 9V6h3v3M12 6V3',
		solar: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19',
		drone: 'M4 7a2 2 0 1 0 .01 0ZM20 7a2 2 0 1 0 .01 0ZM6 7h12M10 9h4v3h-4ZM12 12v3M9 18h6M5 9v-2M19 9v-2',
		droplet: 'M12 3c3 4 5 7 5 10a5 5 0 0 1-10 0c0-3 2-6 5-10Z'
	};

	let swapped = $state(true); // SSR/no-JS/reduced: resolved care icon
	$effect(() => {
		if (!$prefersReducedMotion) swapped = false; // client: start militarised
	});

	let timer;
	function trigger(inView) {
		if (!inView || $prefersReducedMotion) return;
		timer = setTimeout(() => (swapped = true), delay);
	}
</script>

<figure
	class="flex flex-col items-center gap-2 text-center"
	use:inview={{ once: true, threshold: 0.5, onChange: trigger }}
>
	<div class="relative h-12 w-12">
		<svg
			class="absolute inset-0 transition-opacity duration-500"
			class:opacity-0={swapped}
			viewBox="0 0 24 24"
			fill="none"
			stroke="var(--color-mil-600)"
			stroke-width="1.6"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d={icons[from]} />
		</svg>
		<svg
			class="absolute inset-0 transition-opacity duration-500"
			class:opacity-0={!swapped}
			viewBox="0 0 24 24"
			fill="none"
			stroke="var(--color-care-600)"
			stroke-width="1.6"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d={icons[to]} />
		</svg>
	</div>
	<figcaption class="text-xs leading-tight text-slate">
		<span class="block font-medium" style:color="var(--color-mil-700)">{labelFrom}</span>
		<span aria-hidden="true" class="block text-mist">↓</span>
		<span class="block font-medium" style:color="var(--color-care-700)">{labelTo}</span>
	</figcaption>
</figure>
