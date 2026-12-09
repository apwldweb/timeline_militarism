<script>
	// Illustration slot with caption + B&W print fallback (DESIGN-SYSTEM §4, §7).
	// During build, real assets land in static/illustrations/. Until then this
	// renders a labelled placeholder so the story reads end to end.
	let {
		src = '',
		srcset = '',
		sizes = '(min-width: 768px) 720px, 100vw',
		srcPrint = '',
		alt,
		caption = '',
		placeholder = '',
		full = false,
		wide = false,
		/** Optional snippet drawn over the image, e.g. the P5 flags on the UN
		 *  table. Positioned in percentages so it tracks the image at any width. */
		overlay = undefined
	} = $props();

	// The image is lazy and carries no intrinsic size, so its box is 0-high until
	// it decodes. Percentage-positioned overlay children would pile up in the
	// wrong place for that moment, so hold them until it has loaded.
	let imgLoaded = $state(false);

	const width = $derived(
		full ? 'w-full' : wide ? 'mx-auto max-w-6xl px-6' : 'mx-auto max-w-3xl px-6'
	);
</script>

<figure class="my-[var(--spacing-step)] {width}">
	{#if src}
		<div class="relative">
		<picture>
			{#if srcPrint}
				<source media="print" srcset={srcPrint} />
			{/if}
			<img
				{src}
				srcset={srcset || undefined}
				sizes={srcset ? sizes : undefined}
				{alt}
				class="w-full rounded-sm"
				loading="lazy"
				onload={() => (imgLoaded = true)}
			/>
		</picture>
		{#if overlay && imgLoaded}{@render overlay()}{/if}
		</div>
	{:else}
		<!-- Placeholder until illustration assets are delivered -->
		<div
			role="img"
			aria-label={alt}
			class="flex min-h-64 items-center justify-center rounded-sm border-2 border-dashed border-mil-300 bg-mil-50 p-8"
		>
			<div class="max-w-md text-center">
				<p class="font-mono text-[length:var(--text-eyebrow)] tracking-[0.08em] text-mil-600 uppercase">
					Illustration
				</p>
				<p class="mt-2 text-sm text-slate">{placeholder || alt}</p>
			</div>
		</div>
	{/if}
	{#if caption}
		<figcaption class="mx-auto mt-3 max-w-prose px-6 text-sm text-slate">{caption}</figcaption>
	{/if}
</figure>
