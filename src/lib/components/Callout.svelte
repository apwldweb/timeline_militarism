<script>
	// Pull-quote / sourced quote (e.g. the junta's own words in Beat 4).
	let { cite = '', tone = 'dark', children } = $props();
	const text = $derived(tone === 'light' ? 'text-paper' : 'text-ink');
</script>

<blockquote class="mx-auto my-[var(--spacing-step)] max-w-prose px-6">
	<div class="border-l-4 border-care-500 pl-6 {text}">
		<p class="font-display text-[length:var(--text-h2)] leading-snug italic">
			{@render children()}
		</p>
		{#if cite}
			<cite class="mt-3 block font-sans text-sm not-italic text-slate">— {cite}</cite>
		{/if}
	</div>
</blockquote>
