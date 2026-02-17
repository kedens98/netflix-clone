<script lang="ts">
	import type { Notification } from '$lib/types';
	import {
		getNotifications,
		markAsRead,
		markAllRead,
		deleteNotification,
		getUnreadCount
	} from '$lib/stores/notifications.svelte';

	let notifications = $derived(getNotifications());
	let unreadCount = $derived(getUnreadCount());

	function relativeTime(dateStr: string): string {
		const now = Date.now();
		const then = new Date(dateStr).getTime();
		const diffMs = now - then;
		const diffMin = Math.floor(diffMs / 60000);

		if (diffMin < 1) return 'just now';
		if (diffMin < 60) return `${diffMin}m ago`;

		const diffHr = Math.floor(diffMin / 60);
		if (diffHr < 24) return `${diffHr}h ago`;

		const diffDay = Math.floor(diffHr / 24);
		if (diffDay === 1) return 'yesterday';
		if (diffDay < 7) return `${diffDay}d ago`;

		const diffWeek = Math.floor(diffDay / 7);
		return `${diffWeek}w ago`;
	}

	function handleItemClick(n: Notification) {
		if (!n.read) {
			markAsRead(n.id);
		}
	}

	function handleDelete(e: MouseEvent, id: string) {
		e.stopPropagation();
		deleteNotification(id);
	}
</script>

<div
	class="fixed top-14 left-2 right-2 w-auto sm:fixed sm:top-auto sm:left-auto sm:right-auto sm:w-80 sm:absolute sm:top-full sm:right-0 mt-2 max-w-[calc(100vw-2rem)] max-h-[400px] bg-surface border border-white/10 shadow-2xl rounded-lg overflow-hidden"
>
	<!-- Header -->
	<div class="flex items-center justify-between px-4 py-3 border-b border-white/10">
		<h3 class="text-sm font-semibold text-text">Notifications</h3>
		{#if unreadCount > 0}
			<button
				class="text-xs text-text-muted hover:text-text transition-colors"
				onclick={markAllRead}
			>
				Mark all read
			</button>
		{/if}
	</div>

	<!-- Notification list -->
	<div class="overflow-y-auto max-h-[352px]">
		{#if notifications.length === 0}
			<div class="px-4 py-8 text-center text-text-muted text-sm">
				No notifications yet
			</div>
		{:else}
			{#each notifications as n (n.id)}
				<!-- svelte-ignore a11y_no_static_element_interactions -->
				<div
					class="w-full text-left flex items-start gap-3 px-4 py-3 hover:bg-surface-hover transition-colors group cursor-pointer"
					onclick={() => handleItemClick(n)}
					role="listitem"
				>
					<!-- Unread indicator -->
					<div class="mt-1.5 shrink-0 w-2 h-2 rounded-full {n.read ? 'bg-transparent' : 'bg-blue-500'}"></div>

					<!-- Type icon -->
					<div class="mt-0.5 shrink-0">
						{#if n.type === 'new_episode'}
							<!-- Play icon -->
							<svg class="w-4 h-4 text-green-400" fill="currentColor" viewBox="0 0 24 24">
								<path d="M8 5v14l11-7z" />
							</svg>
						{:else if n.type === 'recommendation'}
							<!-- Star icon -->
							<svg class="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
								<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
							</svg>
						{:else if n.type === 'trending'}
							<!-- Fire icon -->
							<svg class="w-4 h-4 text-orange-400" fill="currentColor" viewBox="0 0 24 24">
								<path d="M12 23c-4.97 0-9-3.58-9-8 0-3.19 2.13-6.02 3.5-7.5.46-.5 1.28-.12 1.22.57-.1 1.15.1 2.33.7 3.3.15.24.46.3.67.13l.64-.52c2.1-1.7 3.4-4.1 3.64-6.72.04-.45.55-.68.88-.38C17.07 6.6 20 10.17 20 14c0 5.5-4.97 9-8 9zm-2-5c0 1.84 1.2 3 2.5 3 1.44 0 2.5-1.06 2.5-2.5 0-1.87-1.36-3.5-2.44-4.5-.2-.18-.52-.05-.54.22-.09 1.1-.47 2.1-1.12 2.98-.23.3-.62.42-.96.24A2.03 2.03 0 0110 18z" />
							</svg>
						{:else}
							<!-- Info icon -->
							<svg class="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
								<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
							</svg>
						{/if}
					</div>

					<!-- Content -->
					<div class="flex-1 min-w-0">
						<p class="text-sm text-text {n.read ? 'font-normal' : 'font-semibold'} line-clamp-2">{n.message}</p>
						<p class="text-xs text-text-muted mt-1">{relativeTime(n.created)}</p>
					</div>

					<!-- Delete button (visible on hover) -->
					<button
						class="shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 text-text-muted hover:text-text transition-all mt-0.5"
						onclick={(e) => handleDelete(e, n.id)}
						aria-label="Delete notification"
					>
						<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
						</svg>
					</button>
				</div>
			{/each}
		{/if}
	</div>
</div>
