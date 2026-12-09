<script>
	import { base } from '$app/paths';
	import Story from '$lib/../content/story.svx';
</script>

<svelte:head>
	<title>Militarism's Grip Over Peoples' Resources — APWLD</title>
	<!-- LCP: the hero's base illustration layer -->
	<link
		rel="preload"
		as="image"
		fetchpriority="high"
		imagesrcset="{base}/illustrations/hero/behind-smoke-900.webp 900w, {base}/illustrations/hero/behind-smoke-1800.webp 1800w"
		imagesizes="(orientation: portrait) 140vw, max(100vw, 142vh)"
	/>
	<meta
		name="description"
		content="A feminist data story on how militarism diverts the Asia-Pacific's resources — water, land, food, money, care — away from people and into weapons, bases and corporate profit."
	/>
	<meta property="og:title" content="Militarism's Grip Over Peoples' Resources" />
	<meta
		property="og:description"
		content="Every weapon is paid for twice. A feminist data story for APWLD."
	/>
	<meta property="og:type" content="article" />
</svelte:head>

<Story />
