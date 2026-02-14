<script lang="ts">
	let { titleId, userRating } = $props<{
		titleId: string;
		userRating: 'up' | 'down' | null;
	}>();

	let optimisticRating = $state<'up' | 'down' | null>(userRating);
	let loading = $state(false);

	// Sync with prop changes
	$effect(() => {
		optimisticRating = userRating;
	});

	async function rate(value: 'up' | 'down') {
		if (loading) return;

		const previous = optimisticRating;

		if (optimisticRating === value) {
			// Click same = remove
			optimisticRating = null;
		} else {
			optimisticRating = value;
		}

		loading = true;

		try {
			if (optimisticRating === null) {
				await fetch('/api/ratings', {
					method: 'DELETE',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ titleId })
				});
			} else {
				await fetch('/api/ratings', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ titleId, value: optimisticRating })
				});
			}
		} catch {
			optimisticRating = previous;
		} finally {
			loading = false;
		}
	}
</script>

<div class="flex items-center gap-3">
	<!-- Thumbs Up -->
	<button
		class="w-8 h-8 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center transition-all
			{optimisticRating === 'up'
				? 'border-white bg-white/20'
				: 'border-white/40 hover:border-white bg-transparent hover:bg-white/10'}"
		onclick={() => rate('up')}
		disabled={loading}
		aria-label="Thumbs up"
	>
		{#if optimisticRating === 'up'}
			<!-- Filled thumb up -->
			<svg class="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
				<path d="M2 20h2V8H2v12zM20 9H14l1.3-4.9c.2-.7-.3-1.4-1-1.5-.3 0-.7.1-.9.4L8 9v11h9.6c.8 0 1.5-.5 1.7-1.2l2.3-7.9c.5-1.6-.7-3.2-2.3-2.9H20z"/>
			</svg>
		{:else}
			<!-- Outline thumb up -->
			<svg class="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 9V5a3 3 0 00-3-3l-4 9v11h11.28a2 2 0 002-1.7l1.38-9a2 2 0 00-2-2.3H14zM4 15H2v5a1 1 0 001 1h1v-6z" />
			</svg>
		{/if}
	</button>

	<!-- Thumbs Down -->
	<button
		class="w-8 h-8 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center transition-all
			{optimisticRating === 'down'
				? 'border-white bg-white/20'
				: 'border-white/40 hover:border-white bg-transparent hover:bg-white/10'}"
		onclick={() => rate('down')}
		disabled={loading}
		aria-label="Thumbs down"
	>
		{#if optimisticRating === 'down'}
			<!-- Filled thumb down -->
			<svg class="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
				<path d="M22 4h-2v12h2V4zM4 15h6l-1.3 4.9c-.2.7.3 1.4 1 1.5.3 0 .7-.1.9-.4L16 15V4H6.4c-.8 0-1.5.5-1.7 1.2L2.4 13c-.5 1.6.7 3.2 2.3 2.9H4z"/>
			</svg>
		{:else}
			<!-- Outline thumb down -->
			<svg class="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 15v4a3 3 0 003 3l4-9V2H5.72a2 2 0 00-2 1.7l-1.38 9a2 2 0 002 2.3H10zM20 2h2a1 1 0 011 1v5h-1V2h-2z" />
			</svg>
		{/if}
	</button>
</div>
