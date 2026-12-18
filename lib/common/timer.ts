import { debounce as esDebounce, throttle as esThrottle } from 'es-toolkit';

/**
 * Returns a function, that, as long as it continues to be invoked, will
 * not be triggered. The function will be called after it stops being
 * called for N milliseconds. If `immediate` is passed, trigger the
 * function on the leading edge, instead of the trailing.
 */
export function debounce<F extends (...args: any[]) => void>(
	fn: F,
	time: number,
	immediate = false,
): (...args: Parameters<F>) => void {
	return esDebounce(fn, time, { edges: [immediate ? 'leading' : 'trailing'] });
}

/**
 * Returns a function, that, when invoked, will only be triggered at most once
 * during a given window of time.
 */
export function throttle<F extends (...args: any[]) => void>(
	fn: F,
	time: number,
): (...args: Parameters<F>) => void {
	return esThrottle(fn, time);
}

/**
 * Suspends an asynchronous function for N milliseconds.
 *
 * @param {number} time
 */
export function sleep(time: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, time));
}
