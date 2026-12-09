<script module>
	// Lightweight renderer for the ArchieML copy strings (src/lib/data/copy.json).
	// Supports the small subset of Markdown the story uses — **bold**, *italic*,
	// [links](url), `-` bullet lists and `> ` block quotes — plus an inline
	// [[countup:VALUE|PREFIX|SUFFIX|DECIMALS]] token that renders the animated
	// CountUp component. Text is emitted as escaped Svelte expressions (never
	// {@html}), so the copy can't inject markup.

	const COUNTUP = /\[\[countup:([^\]]*)\]\]/g;

	// Split one line of text into typed inline runs, tracking bold/italic across
	// tokens (so a CountUp inside **bold** stays bold). Returns [{kind,...}].
	export function parseInline(text) {
		const runs = [];
		let bold = false,
			italic = false,
			buf = '';
		const flush = () => {
			if (buf) runs.push({ kind: 'text', value: buf, bold, italic });
			buf = '';
		};
		let i = 0;
		while (i < text.length) {
			if (text.startsWith('**', i)) {
				flush();
				bold = !bold;
				i += 2;
				continue;
			}
			if (text[i] === '*') {
				flush();
				italic = !italic;
				i += 1;
				continue;
			}
			if (text.startsWith('[[countup:', i)) {
				const end = text.indexOf(']]', i);
				if (end !== -1) {
					flush();
					const [to, prefix = '', suffix = '', decimals = '0'] = text
						.slice(i + '[[countup:'.length, end)
						.split('|');
					runs.push({
						kind: 'countup',
						to: Number(to),
						prefix,
						suffix,
						decimals: Number(decimals) || 0,
						bold,
						italic
					});
					i = end + 2;
					continue;
				}
			}
			if (text[i] === '[') {
				const m = /^\[([^\]]+)\]\(([^)]+)\)/.exec(text.slice(i));
				if (m) {
					flush();
					runs.push({ kind: 'link', value: m[1], href: m[2], bold, italic });
					i += m[0].length;
					continue;
				}
			}
			buf += text[i];
			i += 1;
		}
		flush();
		return runs;
	}

	// Split a copy string into block-level nodes.
	export function parseBlocks(md = '') {
		return md
			.split(/\n{2,}/)
			.map((b) => b.trim())
			.filter(Boolean)
			.map((block) => {
				const lines = block.split('\n');
				if (lines.every((l) => /^>\s?/.test(l))) {
					const inner = lines.map((l) => l.replace(/^>\s?/, ''));
					const citeIdx = inner.findIndex((l) => /^[—-]\s/.test(l));
					const cite = citeIdx >= 0 ? inner[citeIdx].replace(/^[—-]\s/, '') : '';
					const quote = inner.filter((_, i) => i !== citeIdx).join(' ');
					return { type: 'quote', runs: parseInline(quote), cite };
				}
				if (lines.every((l) => /^[-*]\s+/.test(l))) {
					return { type: 'list', items: lines.map((l) => parseInline(l.replace(/^[-*]\s+/, ''))) };
				}
				return { type: 'p', runs: parseInline(lines.join(' ')) };
			});
	}
</script>

<script>
	import CountUp from './CountUp.svelte';
	let { md = '' } = $props();
	const blocks = $derived(parseBlocks(md));
</script>

{#snippet runs(list)}
	{#each list as r}
		{#if r.kind === 'countup'}
			<CountUp
				to={r.to}
				prefix={r.prefix}
				suffix={r.suffix}
				decimals={r.decimals}
			/>
		{:else if r.kind === 'link'}
			<a href={r.href} class:font-semibold={r.bold} class:italic={r.italic}>{r.value}</a>
		{:else if r.bold && r.italic}
			<strong><em>{r.value}</em></strong>
		{:else if r.bold}
			<strong>{r.value}</strong>
		{:else if r.italic}
			<em>{r.value}</em>
		{:else}{r.value}{/if}
	{/each}
{/snippet}

{#each blocks as block}
	{#if block.type === 'p'}
		<p>{@render runs(block.runs)}</p>
	{:else if block.type === 'list'}
		<ul>
			{#each block.items as item}
				<li>{@render runs(item)}</li>
			{/each}
		</ul>
	{:else if block.type === 'quote'}
		<blockquote class="rt-quote">
			<p>{@render runs(block.runs)}</p>
			{#if block.cite}<cite>— {block.cite}</cite>{/if}
		</blockquote>
	{/if}
{/each}

<style>
	.rt-quote {
		margin-block: 1.4em;
		border-left: 4px solid var(--color-care-500);
		padding-left: 1.25rem;
		font-style: italic;
	}
	.rt-quote cite {
		display: block;
		margin-top: 0.5rem;
		font-size: 0.875rem;
		font-style: normal;
		opacity: 0.8;
	}
</style>
