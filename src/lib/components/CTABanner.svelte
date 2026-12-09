<script>
	// Closing call to action (Beat 5). Links/copy are placeholders pending APWLD's
	// real campaign ask (MP consultations, toolkit URL).
	let {
		heading = 'Finance care, not killing.',
		body = '',
		links = []
	} = $props();
</script>

<aside class="bg-care-500 text-mil-950">
	<div class="mx-auto max-w-prose px-6 py-[var(--spacing-section)] text-center">
		<h2 class="text-[length:var(--text-h1)] text-mil-950">{heading}</h2>
		<p class="mx-auto mt-4 max-w-[46ch] text-lg">{body}</p>
		<div class="mt-8 flex flex-wrap justify-center gap-4">
			{#each links as link}
				<a
					href={link.href}
					class="inline-block bg-mil-950 px-6 py-3 font-medium text-paper transition hover:bg-mil-800"
				>
					{link.label}
				</a>
			{:else}
				<span class="font-mono text-sm opacity-70">[ CTA links — pending campaign copy ]</span>
			{/each}
		</div>
	</div>
</aside>
