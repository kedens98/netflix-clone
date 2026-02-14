/**
 * Notification store using Svelte 5 runes with PocketBase realtime.
 */
import type { Notification } from '$lib/types';
import pb from '$lib/pocketbase';
import { addToast } from './toasts.svelte';

let notifications = $state<Notification[]>([]);
let unreadCount = $state(0);
let isOpen = $state(false);

export function getNotifications(): Notification[] {
	return notifications;
}

export function getUnreadCount(): number {
	return unreadCount;
}

export function getIsOpen(): boolean {
	return isOpen;
}

export function setIsOpen(value: boolean): void {
	isOpen = value;
}

export function togglePanel(): void {
	isOpen = !isOpen;
}

export async function fetchNotifications(limit = 20): Promise<void> {
	try {
		const res = await fetch(`/api/notifications`);
		if (!res.ok) return;
		const data = await res.json();
		notifications = (data.items ?? []).slice(0, limit);
		unreadCount = notifications.filter((n) => !n.read).length;
	} catch {
		// Silently fail — notifications are non-critical
	}
}

export async function fetchUnreadCount(): Promise<void> {
	try {
		const res = await fetch(`/api/notifications?count=true`);
		if (!res.ok) return;
		const data = await res.json();
		unreadCount = data.count ?? 0;
	} catch {
		// Silently fail
	}
}

export async function markAsRead(id: string): Promise<void> {
	try {
		const res = await fetch(`/api/notifications`, {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ id })
		});
		if (!res.ok) return;

		notifications = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
		unreadCount = notifications.filter((n) => !n.read).length;
	} catch {
		// Silently fail
	}
}

export async function markAllRead(): Promise<void> {
	try {
		const res = await fetch(`/api/notifications`, {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ all: true })
		});
		if (!res.ok) return;

		notifications = notifications.map((n) => ({ ...n, read: true }));
		unreadCount = 0;
	} catch {
		// Silently fail
	}
}

export async function deleteNotification(id: string): Promise<void> {
	try {
		const res = await fetch(`/api/notifications`, {
			method: 'DELETE',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ id })
		});
		if (!res.ok) return;

		const removed = notifications.find((n) => n.id === id);
		notifications = notifications.filter((n) => n.id !== id);
		if (removed && !removed.read) {
			unreadCount = Math.max(0, unreadCount - 1);
		}
	} catch {
		// Silently fail
	}
}

export function subscribe(profileId: string): void {
	pb.authStore.loadFromCookie(document.cookie);

	pb.collection('notifications').subscribe('*', (e) => {
		if (e.record.profile !== profileId) return;

		if (e.action === 'create') {
			const notification: Notification = {
				id: e.record.id,
				profile: e.record.profile,
				title: e.record.title || undefined,
				type: e.record.type,
				read: e.record.read,
				message: e.record.message,
				created: e.record.created,
				expand: e.record.expand?.title ? { title: e.record.expand.title } : undefined
			};

			notifications = [notification, ...notifications];
			unreadCount++;

			// Trigger a toast for the new notification
			const typeMap: Record<string, 'info' | 'success' | 'warning'> = {
				new_episode: 'success',
				recommendation: 'info',
				trending: 'warning',
				system: 'info'
			};
			addToast({
				message: notification.message,
				type: typeMap[notification.type] ?? 'info',
				titleName: notification.expand?.title?.name,
				duration: 5000
			});
		}

		if (e.action === 'update') {
			notifications = notifications.map((n) =>
				n.id === e.record.id
					? { ...n, read: e.record.read, message: e.record.message }
					: n
			);
			unreadCount = notifications.filter((n) => !n.read).length;
		}

		if (e.action === 'delete') {
			const removed = notifications.find((n) => n.id === e.record.id);
			notifications = notifications.filter((n) => n.id !== e.record.id);
			if (removed && !removed.read) {
				unreadCount = Math.max(0, unreadCount - 1);
			}
		}
	});
}

export function unsubscribe(): void {
	pb.collection('notifications').unsubscribe('*');
}
