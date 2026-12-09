<script>
	// Beat 2 — arms flows into Asia & Oceania (SIPRI, delivered TIV 2015–2025),
	// drawn as a Sankey with the LayerChart library (d3-sankey under the hood).
	// Suppliers on the left, recipients on the right; flow width = volume. Single
	// hue (mil-500) per §5.2. ALL flows are visible from the first step; later
	// scrolly steps highlight a subset (P5 sellers, India, the regional buyers,
	// AUKUS, the Quad) in orange and dim the rest. `null` (SSR / no-JS / reduced
	// motion) shows the complete chart with nothing dimmed.
	// Only Chart/Svg/Sankey come from LayerChart — nodes, links and labels are
	// plain SVG (LayerChart's <Text> measurement crashes inside <Sankey>, and we
	// already have exact coordinates from the layout).
	import { Chart, Svg, Sankey } from 'layerchart';
	import dataset from '$lib/data/arms_flows.json';

	// `stage` = active scrolly step index (or null). `highlights` = per-step
	// directive strings authored in ArchieML: 'all' | 'from: A, B' (sellers) |
	// 'into: A, B' (buyers) | 'members: A, B, C' (flows within a bloc).
	let { stage = null, highlights = [] } = $props();

	const { flows } = dataset;

	// Bipartite graph: supplier-side and recipient-side nodes are kept separate so
	// a country that both buys and sells (e.g. China) reads as two distinct
	// endpoints instead of an intermediate hop. Ids are namespaced to avoid
	// collisions; the bare `name` is used for labels and colour rules.
	const suppliers = [...new Set(flows.map((f) => f.supplier))];
	const recipients = [...new Set(flows.map((f) => f.recipient))];
	const graph = {
		nodes: [
			...suppliers.map((name) => ({ id: `s:${name}`, name, side: 'supplier' })),
			...recipients.map((name) => ({ id: `r:${name}`, name, side: 'recipient' }))
		],
		links: flows.map((f) => ({
			source: `s:${f.supplier}`,
			target: `r:${f.recipient}`,
			value: f.tiv
		}))
	};

	// Parse the active step's highlight directive → { type, names } or null
	// (null = no highlight: every flow shown at full weight).
	const hl = $derived.by(() => {
		const spec = stage === null ? null : highlights[stage];
		if (!spec || spec.trim() === 'all') return null;
		const i = spec.indexOf(':');
		if (i < 0) return null;
		return {
			type: spec.slice(0, i).trim(),
			names: spec
				.slice(i + 1)
				.split(',')
				.map((s) => s.trim())
				.filter(Boolean)
		};
	});

	// Does a flow (by endpoint names) match the active highlight?
	function flowMatch(supplier, recipient) {
		if (!hl) return true;
		if (hl.type === 'from') return hl.names.includes(supplier);
		if (hl.type === 'into') return hl.names.includes(recipient);
		if (hl.type === 'members')
			return hl.names.includes(supplier) && hl.names.includes(recipient);
		return false;
	}

	// Node ids touched by a matched flow — used to highlight/dim nodes in step.
	const hiNodes = $derived.by(() => {
		const set = new Set();
		if (!hl) return set;
		for (const f of flows) {
			if (flowMatch(f.supplier, f.recipient)) {
				set.add(`s:${f.supplier}`);
				set.add(`r:${f.recipient}`);
			}
		}
		return set;
	});

	// Node total as a US$-equivalent label. d3-sankey's node.value is the summed
	// flow TIV (in US$ million); /1000 → billions. SIPRI TIV is a volume proxy,
	// not literal sales revenue (see the caption).
	// The United States is the largest seller into the region ($37.5bn of these
	// flows against Russia's $35.0bn). APWLD asked for it to stand out at every
	// step, so its node and flows carry their own colour (imperial red), apart
	// from the orange step highlight. Nodes are ordered by volume within each
	// column, which puts the US at the top of the sellers.
	const US = 'United States';
	const byVolume = (a, b) => b.value - a.value;

	// Volume ordering stacks the smallest buyers (Kazakhstan, Bangladesh,
	// Singapore) at the foot of the column, closer together than their two-line
	// labels are tall. Spread each column's label centres to a minimum gap, then
	// pull the run back up if it overshoots the plot. Nodes stay where d3 put them.
	const LABEL_GAP = 27;
	function labelYs(nodes, height) {
		const ys = new Map();
		for (const side of ['supplier', 'recipient']) {
			const col = nodes
				.filter((n) => n.side === side)
				.map((n) => ({ id: n.id, y: (n.y0 + n.y1) / 2 }))
				.sort((a, b) => a.y - b.y);
			for (let i = 1; i < col.length; i++)
				col[i].y = Math.max(col[i].y, col[i - 1].y + LABEL_GAP);
			const over = (col.at(-1)?.y ?? 0) - (height - 8);
			if (over > 0)
				for (let i = col.length - 1; i >= 0; i--) {
					const cap = i === col.length - 1 ? height - 8 : col[i + 1].y - LABEL_GAP;
					col[i].y = Math.min(col[i].y, cap);
				}
			for (const c of col) ys.set(c.id, c.y);
		}
		return ys;
	}

	// d3-sankey's horizontal link: a cubic from the source node's right edge to
	// the target node's left edge, control points at the horizontal midpoint.
	function linkPath(l) {
		const x0 = l.source.x1;
		const x1 = l.target.x0;
		const xm = (x0 + x1) / 2;
		return `M${x0},${l.y0}C${xm},${l.y0} ${xm},${l.y1} ${x1},${l.y1}`;
	}

	const tivBn = (v) => '$' + (v / 1000).toFixed(1) + 'bn';

	// LayerCake's own clientWidth/clientHeight binding does not fire in this
	// Svelte 5 setup (it stays stuck at its 100×100 fallback). So we measure the
	// container with Svelte 5's bindings — which do work — and hand LayerCake
	// explicit width/height instead of letting it auto-measure.
	let cw = $state(0);
	let ch = $state(0);

	// Gutters have to clear the longest label or it spills toward the narrative
	// column — a reviewer saw the buyer labels clashing with the text on the two
	// `into:` steps. Measured in the browser: the widest is "United States
	// $37.5bn" at 85.2px, and labels sit 8px off the node, so the gutter needs
	// >=94px. The old 84/100 was under that on narrow and marginal on wide.
	// Narrow stays as tight as it can (flows still need room); `top` carries the
	// Sellers/Buyers column headings.
	const pad = $derived(
		cw < 480
			? { top: 34, right: 98, bottom: 10, left: 98 }
			: { top: 34, right: 118, bottom: 10, left: 118 }
	);
	const innerW = $derived(Math.max(0, cw - pad.left - pad.right));
</script>

<div class="arms-sankey" bind:clientWidth={cw} bind:clientHeight={ch}>
	<!-- Re-mount on resize. <Sankey> re-lays out the nodes but hands back the
	     same, mutated `links` objects, so the flows kept their first-layout
	     paths and widths: after any resize they drifted off their nodes and
	     spilled below the chart (APWLD review, Dec 2026). -->
	{#if cw && ch}
		{#key `${cw}x${ch}`}
		<Chart data={graph} width={cw} height={ch} padding={pad}>
		<Svg>
			<Sankey
				nodeId={(d) => d.id}
				nodeAlign="justify"
				nodeSort={byVolume}
				nodeWidth={7}
				nodePadding={14}
				let:nodes
				let:links
			>
				<!-- Column headings: a reviewer asked for these on the diagram
				     rather than explained in the caption below it. -->
				<text class="sankey-col" x="0" y="-14" text-anchor="start">Sellers</text>
				<text class="sankey-col" x={innerW} y="-14" text-anchor="end">Buyers</text>

				{#each links as link (link.source.id + link.target.id)}
					{@const matched = flowMatch(link.source.name, link.target.name)}
					{@const fromUS = link.source.name === US}
					<path
						d={linkPath(link)}
						fill="none"
						stroke={fromUS
							? 'var(--color-imperial-600)'
							: hl && matched
								? 'var(--color-care-500)'
								: 'var(--color-mil-500)'}
						stroke-width={Math.max(1, link.width)}
						opacity={hl ? (matched ? 0.9 : 0.07) : fromUS ? 0.6 : 0.4}
						class="flow-link"
					/>
				{/each}

				{@const ly = labelYs(nodes, ch - pad.top - pad.bottom)}
				{#each nodes as node (node.id)}
					{@const isIndiaDefault =
						!hl && node.side === 'recipient' && node.name === 'India'}
					{@const isHi = hl ? hiNodes.has(node.id) : false}
					{@const accent = isHi || isIndiaDefault}
					{@const isUS = node.side === 'supplier' && node.name === US}
					{@const lx = node.side === 'supplier' ? node.x0 - 8 : node.x1 + 8}
					<g class="flow-node" style:opacity={hl && !isHi ? 0.3 : 1}>
						<rect
							x={node.x0}
							y={node.y0}
							width={node.x1 - node.x0}
							height={node.y1 - node.y0}
							rx="1.5"
							fill={isUS
								? 'var(--color-imperial-600)'
								: accent
									? 'var(--color-care-600)'
									: 'var(--color-mil-700)'}
						/>
						<text
							x={lx}
							y={ly.get(node.id)}
							text-anchor={node.side === 'supplier' ? 'end' : 'start'}
							dominant-baseline="middle"
							fill={isUS
								? 'var(--color-imperial-700)'
								: accent
									? 'var(--color-care-700)'
									: 'var(--color-ink)'}
						>
							<tspan
								x={lx}
								dy="-0.4em"
								class="text-[12.5px] {accent || isUS ? 'font-semibold' : 'font-medium'}"
							>{node.name}</tspan>
							<tspan
								x={lx}
								dy="1.25em"
								class="text-[10px] tabular-nums"
								fill="var(--color-slate)"
							>{tivBn(node.value)}</tspan>
						</text>
					</g>
				{/each}
			</Sankey>
		</Svg>
		</Chart>
		{/key}
	{/if}
</div>

<p class="sankey-note" style:color="var(--color-slate)">
	Flow width = delivered volume (trend-indicator value), 2015–2025. The
	<strong style:color="var(--color-imperial-700)">United States</strong> is the biggest seller into
	the region; India is its largest importer.
</p>

<style>
	.arms-sankey {
		width: 100%;
		height: clamp(420px, 60vh, 620px);
	}
	/* Column headings sit in the padding `top` reserved above the nodes. */
	.arms-sankey :global(text.sankey-col) {
		font-family: var(--font-mono);
		font-size: 11px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		fill: var(--color-slate);
	}
	/* Matches Chart.svelte's source line (mt-2, text-sm) so the caption and the
	   source below it read as one block instead of two mismatched grey lines. */
	.sankey-note {
		margin-top: 0.5rem;
		font-size: 0.875rem;
		line-height: 1.5;
	}
	/* Pinned above the scrolling step cards below lg (Scrolly.svelte) — keep
	   the chart short enough that a card fits beneath it. */
	@media (max-width: 1023px) {
		.arms-sankey {
			height: clamp(300px, 46svh, 480px);
		}
	}
	/* Highlight transitions as steps advance. The global prefers-reduced-motion
	   rule (app.css) zeroes transitions; every flow stays visible, so no
	   information is carried by the fade alone. */
	:global(.flow-link) {
		transition:
			opacity 500ms ease-out,
			stroke 400ms ease-out;
	}
	.flow-node {
		transition: opacity 500ms ease-out;
	}
	.flow-node text {
		transition:
			fill 400ms ease-out,
			font-weight 400ms ease-out;
	}
</style>
