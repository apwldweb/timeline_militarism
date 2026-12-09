<script>
	// Shared responsive SVG container for the native charts (BUILD-PLAN §2, §5.2).
	// Measures its own width, computes the inner plotting box from margins, and
	// hands both to the children snippet so each chart only worries about scales.
	// Below `narrowBelow` it swaps to `marginNarrow`/`heightNarrow` (when given)
	// and passes `narrow: true` so charts can reflow long labels for phones.
	// Renders nothing until width is known (avoids a 0-width first paint).
	let {
		height = 420,
		heightNarrow = 0,
		margin = { top: 16, right: 16, bottom: 36, left: 140 },
		marginNarrow = null,
		narrowBelow = 520,
		ariaLabel = 'Chart',
		children
	} = $props();

	let width = $state(0);
	const narrow = $derived(width > 0 && width < narrowBelow);
	const m = $derived(narrow && marginNarrow ? marginNarrow : margin);
	const h = $derived(narrow && heightNarrow ? heightNarrow : height);
	const iw = $derived(Math.max(0, width - m.left - m.right));
	const ih = $derived(Math.max(0, h - m.top - m.bottom));
</script>

<div class="w-full" bind:clientWidth={width}>
	{#if width > 0}
		<svg
			{width}
			height={h}
			viewBox="0 0 {width} {h}"
			role="img"
			aria-label={ariaLabel}
			class="block w-full overflow-visible"
		>
			<g transform="translate({m.left},{m.top})">
				{@render children({ iw, ih, width, height: h, margin: m, narrow })}
			</g>
		</svg>
	{/if}
</div>
