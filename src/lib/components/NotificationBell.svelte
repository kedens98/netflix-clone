<script lang="ts">
	import NotificationPanel from './NotificationPanel.svelte';
	import {
		getUnreadCount,
		getIsOpen,
		togglePanel,
		setIsOpen,
		fetchNotifications,
		fetchUnreadCount,
		subscribe,
		unsubscribe
	} from '$lib/stores/notifications.svelte';

	let { profileId }: { profileId: string } = $props();

	let unreadCount = $derived(getUnreadCount());
	let isOpen = $derived(getIsOpen());

	let containerEl = $state<HTMLDivElement | null>(null);

	$effect(() => {
		// Fetch initial data and subscribe to realtime
		fetchUnreadCount();
		fetchNotifications();
		subscribe(profileId);

		// Click-outside handler
		function handleClickOutside(e: MouseEvent) {
			if (containerEl && !containerEl.contains(e.target as Node)) {
				setIsOpen(false);
			}
		}

		document.addEventListener('click', handleClickOutside, true);

		return () => {
			unsubscribe();
			document.removeEventListener('click', handleClickOutside, true);
		};
	});

	function handleBellClick() {
		togglePanel();
		if (!isOpen) {
			// Panel is about to open — refresh
			fetchNotifications();
		}
	}
</script>

<div class="relative" bind:this={containerEl}>
	<button
		class="text-text hover:text-text-muted transition-colors relative"
		onclick={handleBellClick}
		aria-label="Notifications"
	>
		<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
			<path
				stroke-linecap="round"
				stroke-linejoin="round"
				stroke-width="2"
				d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
			/>
		</svg>

		{#if unreadCount > 0}
			<span
				class="absolute -top-1 -right-1 bg-primary text-white text-[10px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center px-1"
			>
				{unreadCount > 99 ? '99+' : unreadCount}
			</span>
		{/if}
	</button>

	{#if isOpen}
		<NotificationPanel />
	{/if}
</div>
