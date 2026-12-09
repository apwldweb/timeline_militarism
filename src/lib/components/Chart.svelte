<script>
	import { onMount } from 'svelte';

	// Dual-mode chart (DESIGN-SYSTEM §5.1, BUILD-PLAN §6):
	//  - `id` prop  → responsive Datawrapper embed (the 5 published charts)
	//  - default slot → native Svelte/d3 chart (the 5 to-build)
	// Both share caption/source treatment + a static PNG fallback for no-JS/print.
	let {
		id = '',
		title = '',
		source = '',
		staticSrc = '',
		height = 500,
		children
	} = $props();

	let iframe = $state();

	// Datawrapper posts its rendered height so the iframe can hug its content
	// instead of leaving a gap below short charts. Match on contentWindow so
	// multiple embeds on one page don't clobber each other's heights.
	onMount(() => {
		if (!id) return;
		const onMessage = (event) => {
			const payload = event.data?.['datawrapper-height'];
			if (!payload || !iframe || event.source !== iframe.contentWindow) return;
			for (const key in payload) {
				iframe.style.height = payload[key] + 'px';
			}
		};
		window.addEventListener('message', onMessage);
		return () => window.removeEventListener('message', onMessage);
	});
</script>

<div class="my-[var(--spacing-step)]">
	{#if title}
		<h3 class="mx-auto mb-3 max-w-3xl px-6 text-[length:var(--text-h2)]">{title}</h3>
	{/if}

	<div class="mx-auto max-w-3xl px-6">
		{#if id}
			<!-- Datawrapper responsive embed; PNG fallback for print / no-JS -->
			<iframe
				bind:this={iframe}
				title={title || 'Chart'}
				aria-label={title || 'Chart'}
				src="https://datawrapper.dwcdn.net/{id}/"
				scrolling="no"
				frameborder="0"
				style="width:100%; height:{height}px; border:0;"
				class="dw-embed"
			></iframe>
			{#if staticSrc}
				<noscript>
					<img src={staticSrc} alt={title} class="w-full" />
				</noscript>
			{/if}
		{:else}
			{@render children?.()}
		{/if}
	</div>

	{#if source}
		<p class="mx-auto mt-2 max-w-3xl px-6 text-sm text-slate">Source: {source}</p>
	{/if}
</div>

<style>
	.dw-embed {
		background: transparent;
	}
	@media print {
		.dw-embed {
			display: none;
		}
	}
</style>
