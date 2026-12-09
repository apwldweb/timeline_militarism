<script>
	// Footer source list. `items` is the structured form (org / title / year / url)
	// the reviewers asked for; the `children` slot stays as a fallback so the
	// component keeps working if the Doc ever drops back to a prose blob.
	let { intro = '', items = [], children } = $props();
</script>

<footer class="bg-paper-dk text-paper">
	<div class="mx-auto max-w-prose px-6 py-[var(--spacing-section)]">
		<h2 class="text-[length:var(--text-h2)] text-paper">Sources</h2>
		<div class="mt-4 text-sm leading-relaxed text-mil-200 [&_a]:text-care-300">
			{#if items.length}
				{#if intro}<p class="mb-4">{intro}</p>{/if}
				<ul class="src-list">
					{#each items as s}
						<li>
							<!-- org + title flow as one inline run in the first column. As two
							     grid items, a long title took the `auto` column and squeezed the
							     org to zero width, so the two overprinted (APWLD review). -->
							<span class="src-main"
								><span class="src-org">{s.org}</span
								>{#if s.title}<cite class="src-title"
										>{#if s.url}<a href={s.url} rel="noreferrer noopener" target="_blank"
												>{s.title}</a
											>{:else}{s.title}{/if}</cite
									>{/if}</span
							>
							{#if s.year}<span class="src-year">{s.year}</span>{/if}
						</li>
					{/each}
				</ul>
			{:else if children}
				{@render children()}
			{/if}
		</div>
	</div>
</footer>

<style>
	.src-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.src-list li {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 0 0.75rem;
		align-items: baseline;
		padding-bottom: 0.5rem;
		border-bottom: 1px solid color-mix(in srgb, currentColor 15%, transparent);
	}
	.src-list li:last-child {
		border-bottom: 0;
	}
	.src-org {
		font-weight: 600;
	}
	.src-main {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.src-org:has(+ .src-title)::after {
		content: ' — ';
		font-weight: 400;
		opacity: 0.6;
	}
	.src-title {
		font-style: italic;
	}
	.src-year {
		font-variant-numeric: tabular-nums;
		opacity: 0.7;
		white-space: nowrap;
	}
	@media (max-width: 30rem) {
		.src-list li {
			grid-template-columns: 1fr;
		}
		.src-year {
			grid-column: 1;
		}
	}
</style>
