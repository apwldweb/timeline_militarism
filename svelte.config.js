import adapterVercel from '@sveltejs/adapter-vercel';
import adapterStatic from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { mdsvex } from 'mdsvex';

// Two hosts. APWLD's canonical home is GitHub Pages (apwldweb/timeline_militarism),
// built by .github/workflows/pages.yml with BASE_PATH set to the repo sub-path —
// every static asset reference goes through `base` from $app/paths for that.
// Thibi's Vercel preview keeps adapter-vercel at the domain root.
const pages = process.env.GITHUB_PAGES === 'true';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	extensions: ['.svelte', '.svx'],
	preprocess: [
		vitePreprocess(),
		mdsvex({
			extensions: ['.svx']
		})
	],
	kit: {
		adapter: pages ? adapterStatic({ pages: 'build', assets: 'build', strict: true }) : adapterVercel(),
		paths: {
			base: pages ? (process.env.BASE_PATH ?? '') : ''
		}
	}
};

export default config;
