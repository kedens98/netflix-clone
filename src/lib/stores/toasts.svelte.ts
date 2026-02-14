/**
 * Toast notification store using Svelte 5 runes.
 */

export interface ToastItem {
	id: string;
	message: string;
	type: 'info' | 'success' | 'warning';
	titleName?: string;
	duration: number;
}

let toasts = $state<ToastItem[]>([]);

const timers = new Map<string, ReturnType<typeof setTimeout>>();

export function getToasts(): ToastItem[] {
	return toasts;
}

export function addToast(toast: Omit<ToastItem, 'id'>): void {
	const id = crypto.randomUUID();
	const item: ToastItem = { ...toast, id, duration: toast.duration ?? 5000 };
	toasts = [...toasts, item];

	const timer = setTimeout(() => {
		removeToast(id);
	}, item.duration);
	timers.set(id, timer);
}

export function removeToast(id: string): void {
	const timer = timers.get(id);
	if (timer) {
		clearTimeout(timer);
		timers.delete(id);
	}
	toasts = toasts.filter((t) => t.id !== id);
}
