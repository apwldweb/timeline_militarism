<script>
	// Beat 5 colour reversal (DESIGN-SYSTEM §1.4, §6.2). Wraps the closing
	// "a budget is a moral document" sequence; as the reader scrolls through it
	// the background sweeps mil-900 → care-50 and the text lifts paper → ink —
	// the green-to-orange turn that is the whole piece's argument. The shift is
	// also a brightness/position change (dark → light), so it reads in greyscale
	// and for colour-blind readers (§7), not by hue alone.
	//
	// No-JS / SSR render the resolved warm end-state (the hopeful resolution).
	// prefers-reduced-motion pins to that same end-state — no scroll morph (§6.4).
	import { trackProgress, prefersReducedMotion } from '$lib/stores/scroll';

	let { children } = $props();

	let prog = $state(1); // SSR/no-JS: resolved warm state
	$effect(() => {
		if (!$prefersReducedMotion) prog = 0; // client: start dark, lift on scroll
	});

	// Bring the warmth in by ~two-thirds of the way through, so the closing line
	// lands fully orange rather than only as the section leaves.
	const t = $derived($prefersReducedMotion ? 1 : Math.min(1, prog * 1.5));

	const hex = (h) => [
		parseInt(h.slice(1, 3), 16),
		parseInt(h.slice(3, 5), 16),
		parseInt(h.slice(5, 7), 16)
	];
	const lerp = (a, b, k) => {
		const ca = hex(a),
			cb = hex(b);
		const c = ca.map((x, i) => Math.round(x + (cb[i] - x) * k));
		return `rgb(${c[0]},${c[1]},${c[2]})`;
	};

	const bgTop = $derived(lerp('#28302B', '#FDF3E7', t)); // mil-900 → care-50
	const bgBottom = $derived(lerp('#161B18', '#FAE2C6', t)); // mil-950 → care-100
	const text = $derived(lerp('#F7F5F0', '#1C1F1D', t)); // paper → ink
</script>

<div
	class="reversal"
	style:--bg-top={bgTop}
	style:--bg-bottom={bgBottom}
	style:color={text}
	use:trackProgress={(v) => (prog = v)}
>
	{@render children()}
</div>

<style>
	.reversal {
		background: linear-gradient(to bottom, var(--bg-top), var(--bg-bottom));
		padding-block: var(--spacing-section);
	}
	/* the closing prose inherits the lifting text colour */
	.reversal :global(.prose-body p) {
		color: inherit;
	}
</style>
