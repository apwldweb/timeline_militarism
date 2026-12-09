<script>
	// Centred reading column (DESIGN-SYSTEM §2.3, §3.1). Wraps narrative blocks.
	let { lead = false, children } = $props();
</script>

<div class="mx-auto max-w-prose px-6">
	<div class="prose-body" class:lead>
		{@render children()}
	</div>
</div>

<style>
	.prose-body :global(p) {
		margin-block: 1.4em;
	}
	.prose-body :global(strong) {
		font-weight: 650;
	}
	.prose-body :global(em) {
		font-style: italic;
	}
	.prose-body :global(a) {
		color: var(--color-care-700);
		text-underline-offset: 3px;
		text-decoration-thickness: 1px;
	}
	.prose-body.lead :global(p) {
		font-size: var(--text-lead);
		line-height: 1.55;
	}
	.prose-body :global(ul) {
		margin-block: 1.4em;
		padding-left: 1.25em;
		list-style: none;
	}
	.prose-body :global(li) {
		position: relative;
		margin-block: 0.7em;
		padding-left: 1.1em;
	}
	.prose-body :global(li)::before {
		content: '';
		position: absolute;
		left: 0;
		top: 0.62em;
		width: 0.45em;
		height: 0.45em;
		background: var(--color-care-500);
		border-radius: 1px;
	}
</style>
