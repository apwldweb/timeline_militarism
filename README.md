# Militarism's Grip Over Peoples' Resources

A feminist data story for the Asia Pacific Forum on Women, Law and Development
(APWLD) on how militarism diverts the region's resources away from people and
into weapons, bases and corporate profit.

Built with [SvelteKit](https://svelte.dev/docs/kit) and prerendered to a single
static page. Produced by Thibi.

## Publishing (GitHub Pages)

Every push to `main` builds the site and publishes it with GitHub Actions
(`.github/workflows/pages.yml`). The site is served at
`https://<owner>.github.io/<repo>/`.

One-time setup, by a repository admin: **Settings → Pages → Build and
deployment → Source: GitHub Actions**. To use a custom domain instead, add it
under Settings → Pages, put the domain in `static/CNAME`, and set `BASE_PATH`
to `''` in the workflow.

## Working on it locally

Requires Node.js 22.

```sh
npm ci
npm run dev        # http://localhost:5173
npm run build      # production build
npm run preview    # serve the production build
```

To reproduce the GitHub Pages build exactly (served under a sub-path):

```sh
GITHUB_PAGES=true BASE_PATH=/timeline_militarism npm run build   # output in build/
```

## Where things live

| Path | What |
| --- | --- |
| `src/content/story.svx` | The story: order of sections, charts and illustrations |
| `src/lib/data/copy.json` | All story text (headings, paragraphs, captions, sources) |
| `src/lib/charts/` | Native interactive charts (arms-flows Sankey, jobs waffle, "what it could buy", top producers) |
| `src/lib/components/` | Layout and scrollytelling building blocks |
| `research/datasets/` | Source CSVs; `scripts/build-data.mjs` turns them into `src/lib/data/*.json` on every build |
| `static/charts/` | Static fallback images for the Datawrapper charts |
| `static/illustrations/` | Optimised artwork (WebP) |
| `DESIGN-SYSTEM.md` | Colour, type, layout and motion rules referenced throughout the code |

### Editing text

Story text lives in `src/lib/data/copy.json`. Edit the string, commit, and
push; the site republishes automatically. Inline formatting uses Markdown
(`**bold**`, `[link](https://…)`).

### Charts

Most charts are Datawrapper embeds (with PNG fallbacks in `static/charts/`).
The arms-flows Sankey, jobs waffle, "what it could buy" scrolly and top
producers chart are drawn in code from the CSVs in `research/datasets/`.

## Data sources

SIPRI Military Expenditure Database, SIPRI Arms Transfers Database, SIPRI Top
100 Arms-producing and Military Services Companies, World Bank / WHO,
Pollin & Garrett-Peltier (PERI, UMass Amherst), and APWLD member research. Full
citations are listed at the foot of the story.
