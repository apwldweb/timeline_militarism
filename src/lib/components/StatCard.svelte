<script>
	// Big figure + label (Beat 4 case stats). The number counts up when it
	// scrolls into view; SSR / no-JS / reduced-motion show the final value.
	import CountUp from './CountUp.svelte';

	let {
		value,
		label,
		prefix = '',
		suffix = '',
		decimals = 0,
		tone = 'light'
	} = $props();
	const sub = $derived(tone === 'light' ? 'text-mil-200' : 'text-slate');
</script>

<div class="text-center" style="container-type: inline-size">
	<div class="font-mono text-[length:var(--text-stat)] leading-none font-medium text-care-400 whitespace-nowrap">
		<CountUp to={value} {prefix} {suffix} {decimals} />
	</div>
	<p class="mx-auto mt-3 max-w-[22ch] text-sm {sub}">{label}</p>
</div>
