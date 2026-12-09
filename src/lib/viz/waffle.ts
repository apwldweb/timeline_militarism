/**
 * Waffle layout maths — ported from ~/Coding_work/tempo-deforestation
 * (`src/lib/viz/waffle.ts`), which is itself a port of the "Waffle Chart Maker"
 * Observable notebook (https://observablehq.com/d/050872174e055fad).
 *
 * Only the value→squares half of that module is reused. The notebook packs every
 * variable into ONE square grid, filling sequentially — a parts-of-a-whole
 * waffle. Jobs-per-US$1bn are independent rates, not shares of a total, so a
 * single packed grid would imply a whole that does not exist (the same reason a
 * pie chart is wrong for this data). `buildRows` lays each variable out as its
 * own row instead: length carries magnitude, the squares stay countable.
 */

export interface WaffleDatum {
	/** Stable key; also the row label. */
	sector: string;
	value: number;
}

export interface WaffleRow {
	sector: string;
	value: number;
	squares: number;
}

export interface WaffleCell {
	sector: string;
	/** 0-based position within the row. */
	col: number;
	/** 0-based row index, in the order given. */
	row: number;
}

/**
 * `value` / `oneSquareVal`, rounded per variable.
 *
 * Rounding each row independently (rather than apportioning a fixed total)
 * means a row's square count can differ by one from what a shared total would
 * give. That is the notebook's behaviour and the right trade-off here: each
 * figure stays faithful to the number the prose cites next to it.
 */
export const toRows = (data: WaffleDatum[], oneSquareVal: number): WaffleRow[] => {
	if (!Number.isFinite(oneSquareVal) || oneSquareVal <= 0) return [];
	return data.map((d) => {
		const value = Number(d.value);
		return {
			sector: d.sector,
			value: Number.isFinite(value) ? value : 0,
			squares: Number.isFinite(value) ? Math.max(0, Math.round(value / oneSquareVal)) : 0
		};
	});
};

/** Longest row, which sets the horizontal scale for all of them. */
export const maxSquares = (rows: WaffleRow[]): number =>
	rows.reduce((max, r) => Math.max(max, r.squares), 0);

/** One cell per square, laid out row by row in the order given. */
export const buildRows = (rows: WaffleRow[]): WaffleCell[] => {
	const cells: WaffleCell[] = [];
	rows.forEach((r, row) => {
		for (let col = 0; col < r.squares; col += 1) cells.push({ sector: r.sector, col, row });
	});
	return cells;
};

/**
 * A deterministic pseudo-random number in [0, 1) from a cell index.
 *
 * Staggered per-cell transition delays need scatter, but `Math.random()` during
 * render would reshuffle on every reactive update and break SSR hydration — so
 * hash the index instead. Ported unchanged from tempo-deforestation.
 */
export const jitter = (i: number): number => {
	const x = Math.sin(i * 12.9898) * 43758.5453;
	return x - Math.floor(x);
};
