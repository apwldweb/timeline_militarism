// Global motion-preference primitive + scroll-linked progress action
// (DESIGN-SYSTEM §6.3, BUILD-PLAN §6). Step-based motion uses the cheaper
// IntersectionObserver action in `$lib/actions/inview` instead.
import { readable } from 'svelte/store';

/**
 * Tracks the user's `prefers-reduced-motion` setting reactively. Every motion
 * in the piece gates on this and falls back to a static end-state (§6.4).
 * Defaults to `false` so SSR renders the motion-capable markup; the client
 * corrects on mount before any animation starts.
 */
export const prefersReducedMotion = readable(false, (set) => {
	if (typeof window === 'undefined' || !window.matchMedia) return;
	const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
	set(mq.matches);
	const handler = (e: MediaQueryListEvent) => set(e.matches);
	mq.addEventListener('change', handler);
	return () => mq.removeEventListener('change', handler);
});

/**
 * Svelte action reporting a node's progress across the viewport as 0→1:
 * 0 the instant its top edge reaches the bottom of the viewport, 1 once its
 * bottom edge clears the top. Drives continuous, scroll-linked motion scoped
 * to one section — the Beat 5 green→orange reversal. rAF-throttled; cleans up
 * on destroy. (For one-shot enter/exit, use `inview` instead.)
 */
export function trackProgress(
	node: HTMLElement,
	callback: (progress: number) => void
) {
	if (typeof window === 'undefined') return;
	let cb = callback;
	let raf = 0;
	const measure = () => {
		raf = 0;
		const rect = node.getBoundingClientRect();
		const vh = window.innerHeight;
		const total = rect.height + vh || 1;
		cb(Math.min(1, Math.max(0, (vh - rect.top) / total)));
	};
	const onScroll = () => {
		if (!raf) raf = requestAnimationFrame(measure);
	};
	measure();
	window.addEventListener('scroll', onScroll, { passive: true });
	window.addEventListener('resize', onScroll, { passive: true });
	return {
		update(next: (progress: number) => void) {
			cb = next;
		},
		destroy() {
			if (raf) cancelAnimationFrame(raf);
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
		}
	};
}
