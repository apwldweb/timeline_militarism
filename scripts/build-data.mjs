// scripts/build-data.mjs — BUILD-PLAN §4
// Reads source CSVs from research/datasets/ and emits clean, chart-ready JSON to
// src/lib/data/. Runs as the `prebuild` npm hook so the native charts always
// build from the corrected dossier figures. A few sentinel assertions fail the
// build loudly if a source CSV drifts.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'research', 'datasets');
const OUT = join(ROOT, 'src', 'lib', 'data');
mkdirSync(OUT, { recursive: true });

// --- minimal CSV parser (handles quoted fields with embedded commas) ---------
function parseCsv(text) {
	const rows = [];
	let row = [];
	let field = '';
	let inQuotes = false;
	for (let i = 0; i < text.length; i++) {
		const c = text[i];
		if (inQuotes) {
			if (c === '"') {
				if (text[i + 1] === '"') {
					field += '"';
					i++;
				} else inQuotes = false;
			} else field += c;
		} else if (c === '"') inQuotes = true;
		else if (c === ',') {
			row.push(field);
			field = '';
		} else if (c === '\n' || c === '\r') {
			if (c === '\r' && text[i + 1] === '\n') i++;
			if (field !== '' || row.length) {
				row.push(field);
				rows.push(row);
				row = [];
				field = '';
			}
		} else field += c;
	}
	if (field !== '' || row.length) {
		row.push(field);
		rows.push(row);
	}
	const header = rows.shift();
	return rows.map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
}

const read = (name) => parseCsv(readFileSync(join(SRC, name), 'utf8'));
const num = (v) => Number(String(v).replace(/,/g, ''));

function write(name, data) {
	writeFileSync(join(OUT, name), JSON.stringify(data, null, '\t') + '\n');
	console.log(`  ✓ ${name} (${Array.isArray(data) ? data.length + ' rows' : 'object'})`);
}

function assert(cond, msg) {
	if (!cond) {
		console.error(`\n✗ build-data sentinel failed: ${msg}\n`);
		process.exit(1);
	}
}

console.log('build-data: transforming research CSVs → src/lib/data/');

// --- 1. jobs per $1bn (PERI/UMass, US economy 2011) --------------------------
const jobs = read('jobs_per_billion_usd.csv')
	.map((r) => ({ sector: r.sector, jobs: num(r.jobs_per_1bn_usd) }))
	.sort((a, b) => b.jobs - a.jobs);
assert(
	jobs.find((d) => d.sector === 'Military')?.jobs === 11200,
	'jobs_per_billion: Military expected 11200'
);
assert(
	jobs.find((d) => d.sector === 'Education')?.jobs === 26700,
	'jobs_per_billion: Education expected 26700'
);
write('jobs_per_billion.json', jobs);

// --- 2. what a fraction of military spending could buy -----------------------
// Short labels keyed off the dossier goal strings; pct is share of world milex
// (2025 = US$2,887bn, SIPRI current US$ — the story's headline "US$2.9 trillion"). The climate row uses UNEP's UPPER estimate so the chart and
// the Beat 3 prose bullet cite the same figure.
const SHORT = {
	'End world hunger by 2030': 'End world hunger',
	'Fully vaccinate every child': 'Vaccinate every child',
	'Climate adaptation developing countries (upper estimate)': 'Climate adaptation (developing world)',
	'12 years quality education all children low/lower-mid income': '12 yrs education for every child'
};
const buy = read('what_milex_could_buy.csv')
	.filter((r) => SHORT[r.goal])
	.map((r) => ({
		goal: SHORT[r.goal],
		fullGoal: r.goal,
		costBn: num(r.annual_or_total_cost_usd_bn),
		pct: num(r.pct_of_milex),
		timeframe: r.timeframe,
		source: r.primary_source
	}))
	.sort((a, b) => a.pct - b.pct);
assert(
	buy.find((d) => d.goal === 'End world hunger')?.pct === 3.2,
	'what_could_buy: End world hunger expected 3.2%'
);
assert(
	buy.find((d) => d.goal === 'Climate adaptation (developing world)')?.costBn === 387,
	'what_could_buy: climate expected UNEP upper estimate (387bn) — matches the Beat 3 bullet'
);
assert(buy.length === 4, 'what_could_buy: expected 4 curated goals');
write('what_milex_could_buy.json', buy);

// --- 3. top weapons producers (SIPRI Top 100, 2024) --------------------------
// Brand logos live in static/logos (served from /logos). Keyed by the cleaned
// company name so the map survives JSON regeneration. Logos are tinted to the
// chart's palette at render time (see TopProducers.svelte).
const LOGO_BY_COMPANY = {
	'Lockheed Martin': '/logos/lockheed-martin.svg',
	RTX: '/logos/rtx.svg',
	'Northrop Grumman': '/logos/northrop-grumman.svg',
	'BAE Systems': '/logos/bae-systems.svg',
	'General Dynamics': '/logos/general-dynamics.svg',
	Boeing: '/logos/boeing.svg',
	Rostec: '/logos/rostec.svg',
	AVIC: '/logos/avic.svg',
	CETC: '/logos/cetc.png',
	'L3Harris Technologies': '/logos/l3harris.svg'
};
const producers = read('sipri_top100_2024_full.csv')
	.map((r) => {
		const company = r.company.replace(/\s+Corp\.$/, '');
		return {
			rank: num(r.rank_2024),
			company,
			country: r.country,
			revenueBn: +(num(r.arms_revenue_2024_usd_m) / 1000).toFixed(2),
			logo: LOGO_BY_COMPANY[company] ?? null
		};
	})
	.filter((d) => d.rank <= 10)
	.sort((a, b) => a.rank - b.rank);
assert(producers[0]?.company === 'Lockheed Martin', 'top_producers: rank 1 expected Lockheed Martin');
assert(producers[0]?.revenueBn === 64.65, 'top_producers: Lockheed revenue expected 64.65bn');
write('top_producers.json', producers);

// --- 4. arms flows into Asia & Oceania (SIPRI, 2015–2025 TIV) ----------------
const TOP_FLOWS = 16;
const flowsRaw = read('arms_flows_into_asia_oceania_2015_2025_tiv.csv')
	.map((r) => ({
		supplier: r.supplier,
		recipient: r.recipient,
		tiv: num(r.delivered_tiv_2015_2025)
	}))
	.sort((a, b) => b.tiv - a.tiv)
	.slice(0, TOP_FLOWS);
assert(
	flowsRaw[0]?.supplier === 'Russia' && flowsRaw[0]?.recipient === 'India' && flowsRaw[0]?.tiv === 22863.4,
	'arms_flows: top flow expected Russia→India 22863.4'
);
const suppliers = [...new Set(flowsRaw.map((d) => d.supplier))];
const recipients = [...new Set(flowsRaw.map((d) => d.recipient))];
write('arms_flows.json', {
	note: `Top ${TOP_FLOWS} supplier→recipient flows into Asia & Oceania by delivered TIV, 2015–2025.`,
	suppliers,
	recipients,
	flows: flowsRaw
});

console.log('build-data: done.');
