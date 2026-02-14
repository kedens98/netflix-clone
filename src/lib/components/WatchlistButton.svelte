<script lang="ts">
	let { titleId, isInWatchlist } = $props<{
		titleId: string;
		isInWatchlist: boolean;
	}>();

	let optimisticState = $state(isInWatchlist);
	let loading = $state(false);

	// Sync with prop changes
	$effect(() => {
		optimisticState = isInWatchlist;
	});

	async function toggle() {
		if (loading) return;

		const previous = optimisticState;
		optimisticState = !optimisticState;
		loading = true;

		try {
			if (previous) {
				await fetch('/api/watchlist', {
					method: 'DELETE',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ titleId })
				});
			} else {
				await fetch('/api/watchlist', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ titleId })
				});
			}
		} catch {
			optimisticState = previous;
		} finally {
			loading = false;
		}
	}
</script>

<button
	class="px-6 py-2.5 md:px-8 md:py-3 bg-white/30 hover:bg-white/20 text-white font-semibold rounded transition-colors flex items-center gap-2"
	onclick={toggle}
	disabled={loading}
>
	{#if loading}
		<svg class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
			<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
			<path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
		</svg>
	{:else if optimisticState}
		<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
		</svg>
	{:else}
		<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
		</svg>
	{/if}
	My List
</button>
