<script>
	// Section wrapper — sets the per-beat background register (DESIGN-SYSTEM §1.4)
	// and the eyebrow label. Children are the narrative + assets.
	let { id, label = '', bg = 'paper', tone = 'dark', children } = $props();

	const bgClass = {
		paper: 'bg-paper text-ink',
		'paper-dk': 'bg-paper-dk text-paper',
		'mil-50': 'bg-mil-50 text-ink',
		'mil-900': 'bg-mil-900 text-paper'
	};

	// eyebrow colour adapts to the background tone
	const accent = $derived(tone === 'light' ? 'text-care-300' : 'text-care-700');
</script>

<section {id} class="{bgClass[bg]} py-[var(--spacing-section)]">
	{#if label}
		<div class="mx-auto max-w-prose px-6">
			<p
				class="{accent} mb-[var(--spacing-step)] font-mono text-[length:var(--text-beat-label)] font-bold tracking-[0.06em] uppercase"
			>
				{label}
			</p>
		</div>
	{/if}
	{@render children()}
</section>
