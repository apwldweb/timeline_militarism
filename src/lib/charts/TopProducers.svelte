<script>
	import { base } from '$app/paths';
	// Beat 5 — the ten largest arms producers by 2024 revenue (SIPRI Top 100).
	// 2024 is the latest Top 100 release; the rest of the story is on 2025 data, so
	// the axis and aria text name the year explicitly rather than leaving it implied.
	// Horizontal bars, direct-labelled with logo + country + $bn. Single hue
	// (mil-600): the ranking reads by length and order, greyscale-safe.
	// Most brands are wordmarks, so the logo IS the name and stands alone above
	// the country. Rostec & AVIC are pictorial emblems, so they pair the mark
	// with a written name on one line. All logos are silhouette-tinted to
	// mil-700 so the mixed corporate colours fold into the monochrome palette.
	import { scaleLinear, scaleBand } from 'd3-scale';
	import { max } from 'd3-array';
	import ChartFrame from './ChartFrame.svelte';
	import data from '$lib/data/top_producers.json';

	// Emblem brands that need a written name alongside the mark.
	const NAMED = new Set(['Rostec', 'AVIC']);

	// Wordmark logo box (right edge flush at x = -12), stacked above the country.
	const LOGO_W = 150;
	const LOGO_H = 20;
	// Inline emblem box for the NAMED brands: sits to the left of the name.
	const EMB_W = 26;
	const EMB_H = 20;
	const EMB_RIGHT = -60; // right edge of the emblem, clearing the short name

	const ROW = 54; // per-company vertical step; room for the stacked label
</script>

<ChartFrame
	height={data.length * ROW + 44}
	margin={{ top: 8, right: 56, bottom: 36, left: 172 }}
	ariaLabel={`Bar chart of the ten largest arms producers by 2024 revenue in US$ billion: ${data
		.map((d) => `${d.company} ${d.revenueBn}`)
		.join('; ')}. Source: SIPRI Top 100, 2024 — the latest available release.`}
>
	{#snippet children({ iw, ih })}
		{@const x = scaleLinear()
			.domain([0, max(data, (d) => d.revenueBn)])
			.range([0, iw])}
		{@const y = scaleBand()
			.domain(data.map((d) => d.company))
			.range([0, ih])
			.padding(0.5)}

		<defs>
			<!-- Flatten each logo to a single-colour silhouette in mil-700 via its
			     own alpha channel, so mixed brand colours read as one tone. -->
			<filter id="tp-logo-tint" color-interpolation-filters="sRGB">
				<feFlood style="flood-color: var(--color-mil-700)" result="tint" />
				<feComposite in="tint" in2="SourceGraphic" operator="in" />
			</filter>
		</defs>

		<line x1="0" x2={iw} y1={ih} y2={ih} stroke="var(--color-mist)" />

		{#each data as d (d.company)}
			{@const cy = y.bandwidth() / 2}
			{@const named = NAMED.has(d.company)}
			<g transform="translate(0,{y(d.company)})">
				{#if d.logo && named}
					<!-- Emblem + written name on one line, right-aligned -->
					<image
						href={base + d.logo}
						x={EMB_RIGHT - EMB_W}
						y={cy - 8 - EMB_H / 2}
						width={EMB_W}
						height={EMB_H}
						preserveAspectRatio="xMaxYMid meet"
						filter="url(#tp-logo-tint)"
						role="presentation"
					/>
					<text
						x="-12"
						y={cy - 8}
						text-anchor="end"
						dominant-baseline="middle"
						class="fill-ink text-[12.5px] font-medium"
					>
						{d.company}
					</text>
				{:else if d.logo}
					<!-- Wordmark logo stands in for the name -->
					<image
						href={base + d.logo}
						x={-12 - LOGO_W}
						y={cy - 8 - LOGO_H / 2}
						width={LOGO_W}
						height={LOGO_H}
						preserveAspectRatio="xMaxYMid meet"
						filter="url(#tp-logo-tint)"
						role="presentation"
					/>
				{/if}
				<text
					x="-12"
					y={cy + 12}
					text-anchor="end"
					dominant-baseline="middle"
					class="text-[11px]"
					style:fill="var(--color-slate)"
				>
					{d.country}
				</text>
				<rect x="0" y="0" width={x(d.revenueBn)} height={y.bandwidth()} rx="2" fill="var(--color-mil-600)" />
				<text
					x={x(d.revenueBn) + 8}
					y={cy}
					dominant-baseline="middle"
					class="text-[12px] font-medium tabular-nums"
					style:fill="var(--color-slate)"
				>
					${d.revenueBn}bn
				</text>
			</g>
		{/each}

		<text x="0" y={ih + 28} class="text-[12px]" style:fill="var(--color-slate)">
			Arms revenue, 2024 (US$ billion) — latest SIPRI Top 100
		</text>
	{/snippet}
</ChartFrame>
