<script>
	// Beat 3 — jobs supported per US$1 billion of public spending, one row of
	// squares per sector (DESIGN-SYSTEM §5.2). Each square is 1,000 jobs, so the
	// comparison is countable as well as measurable: "for US$1bn you get this
	// many nurses, or this many soldiers".
	//
	// Deliberately NOT a pie (a reviewer suggested one) and not a single packed
	// waffle grid: these are independent rates, not slices of one total, so any
	// form implying a whole would state something false. Length and position
	// carry the magnitude, which also keeps it legible in greyscale.
	import { scaleBand } from 'd3-scale';
	import ChartFrame from './ChartFrame.svelte';
	import jobs from '$lib/data/jobs_per_billion.json';
	import { toRows, maxSquares, buildRows } from '$lib/viz/waffle';

	const PER_SQUARE = 1000;
	// The prose names these four; "Household consumption" is in the source data
	// (PERI's full table) but nowhere in the story, so it would raise a question
	// the text never answers. Filtered here, not in the data.
	const SHOWN = ['Education', 'Health care', 'Clean energy', 'Military'];
	const CALLOUT = 'Military';

	const data = $derived(
		SHOWN.map((sector) => jobs.find((j) => j.sector === sector)).filter(Boolean)
	);
	const rows = $derived(toRows(data.map((d) => ({ sector: d.sector, value: d.jobs })), PER_SQUARE));
	const cells = $derived(buildRows(rows));
	const perRow = $derived(maxSquares(rows));

	const ROW_H = 58;
	const fmt = (n) => n.toLocaleString('en-GB');
</script>

<ChartFrame
	height={rows.length * ROW_H + 28}
	margin={{ top: 8, right: 16, bottom: 20, left: 16 }}
	marginNarrow={{ top: 8, right: 8, bottom: 20, left: 8 }}
	ariaLabel={`Jobs supported by US$1 billion of spending, one square per 1,000 jobs: ${rows
		.map((r) => `${r.sector} ${fmt(r.value)}`)
		.join('; ')}. Source: PERI/UMass, US economy, 2011.`}
>
	{#snippet children({ iw })}
		{@const x = scaleBand().domain([...Array(perRow).keys()]).range([0, iw]).paddingInner(0.16)}
		{@const side = Math.min(x.bandwidth(), 22)}

		{#each rows as r, i (r.sector)}
			{@const callout = r.sector === CALLOUT}
			<g transform="translate(0,{i * ROW_H})">
				<text
					x="0"
					y="14"
					class="text-[13px]"
					style:fill="var(--color-ink)"
					style:font-weight={callout ? 600 : 400}>{r.sector}</text
				>
				<text
					x="0"
					y="14"
					text-anchor="end"
					transform="translate({iw},0)"
					class="font-mono text-[13px]"
					style:fill={callout ? 'var(--color-care-700)' : 'var(--color-slate)'}
					style:font-weight={callout ? 600 : 400}>{fmt(r.value)} jobs</text
				>
			</g>
		{/each}

		{#each cells as c (c.sector + '-' + c.col)}
			{@const callout = c.sector === CALLOUT}
			<rect
				x={x(c.col)}
				y={c.row * ROW_H + 24}
				width={side}
				height={side}
				rx="1.5"
				fill={callout ? 'var(--color-care-500)' : 'var(--color-mil-600)'}
			/>
		{/each}

		<text
			x="0"
			y={rows.length * ROW_H + 6}
			class="text-[12px]"
			style:fill="var(--color-slate)">Each square = 1,000 jobs per US$1 billion spent.</text
		>
	{/snippet}
</ChartFrame>
