// IntersectionObserver Svelte action (DESIGN-SYSTEM §6.3). The cheap, robust
// way to activate a scroll step: calls `onChange(true)` when the node enters
// the viewport and `onChange(false)` when it leaves. With `once: true` it
// fires the first entry then disconnects — the pattern for count-ups and
// one-shot chart/figure reveals.

export interface InviewParams {
	/** 0–1 visibility ratio that counts as "in view". */
	threshold?: number;
	/** Margin around the root, e.g. '0px 0px -20% 0px' to trigger early/late. */
	rootMargin?: string;
	/** Fire only the first time the node enters, then stop observing. */
	once?: boolean;
	onChange?: (inView: boolean, entry?: IntersectionObserverEntry) => void;
}

export function inview(node: HTMLElement, params: InviewParams = {}) {
	// No IO (old browser / SSR-less hydration edge) → treat as permanently
	// visible so nothing is hidden behind an effect that never fires.
	if (typeof IntersectionObserver === 'undefined') {
		params.onChange?.(true);
		return {};
	}

	let current = params;
	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				current.onChange?.(entry.isIntersecting, entry);
				if (entry.isIntersecting && current.once) observer.disconnect();
			}
		},
		{ threshold: params.threshold ?? 0, rootMargin: params.rootMargin ?? '0px' }
	);
	observer.observe(node);

	return {
		update(next: InviewParams) {
			current = next;
		},
		destroy() {
			observer.disconnect();
		}
	};
}
