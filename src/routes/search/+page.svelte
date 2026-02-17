<script lang="ts">
	import TitleCard from '$lib/components/TitleCard.svelte';
	import type { Title, SearchHistoryItem } from '$lib/types';

	let { data } = $props();

	let query = $state('');
	let results: { movies: Title[]; series: Title[]; people: { id: string; name: string; photo_url: string }[] } | null = $state(null);
	let loading = $state(false);
	let searchHistory = $state<SearchHistoryItem[]>(data.searchHistory);
	let noResults = $state(false);
	let searchInput: HTMLInputElement | undefined = $state();

	// Track the last query that was saved to history
	let lastSavedQuery = $state('');

	// Debounced search via $effect
	$effect(() => {
		const currentQuery = query.trim();

		if (currentQuery.length === 0) {
			results = null;
			noResults = false;
			return;
		}

		const debounceTimer = setTimeout(async () => {
			await performSearch(currentQuery);
		}, 300);

		return () => clearTimeout(debounceTimer);
	});

	// Save to history after 2s of stable query
	$effect(() => {
		const currentQuery = query.trim();

		if (currentQuery.length < 2 || currentQuery === lastSavedQuery) return;

		const saveTimer = setTimeout(() => {
			saveToHistory(currentQuery);
		}, 2000);

		return () => clearTimeout(saveTimer);
	});

	// Auto-focus input on mount
	$effect(() => {
		if (searchInput) {
			searchInput.focus();
		}
	});

	async function performSearch(q: string) {
		loading = true;
		noResults = false;
		try {
			const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
			if (res.ok) {
				const data = await res.json();
				results = data;
				noResults =
					data.movies.length === 0 &&
					data.series.length === 0 &&
					data.people.length === 0;
			}
		} catch (err) {
			console.error('Search failed:', err);
		} finally {
			loading = false;
		}
	}

	async function saveToHistory(q: string) {
		if (q === lastSavedQuery) return;
		lastSavedQuery = q;
		try {
			await fetch('/api/search', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ query: q })
			});
			// Refresh history — add to front if not already there
			if (!searchHistory.some((h) => h.query === q)) {
				searchHistory = [{ id: '', profile: '', query: q, searched_at: new Date().toISOString() }, ...searchHistory].slice(0, 10);
			}
		} catch (err) {
			console.error('Failed to save search history:', err);
		}
	}

	async function deleteHistoryItem(item: SearchHistoryItem) {
		try {
			await fetch('/api/search', {
				method: 'DELETE',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ id: item.id })
			});
			searchHistory = searchHistory.filter((h) => h.id !== item.id);
		} catch (err) {
			console.error('Failed to delete history item:', err);
		}
	}

	function handleChipClick(historyQuery: string) {
		query = historyQuery;
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter' && query.trim().length >= 2) {
			saveToHistory(query.trim());
		}
	}

	function clearQuery() {
		query = '';
		results = null;
		noResults = false;
		searchInput?.focus();
	}
</script>

<svelte:head>
	<title>{query ? `${query} - Search` : 'Search'} | Kflix</title>
</svelte:head>

<div class="min-h-screen pt-24 px-4 md:px-8 pb-12">
	<!-- Search Input -->
	<div class="relative max-w-3xl mx-auto mb-8">
		<!-- Search icon -->
		<svg
			class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted"
			fill="none"
			stroke="currentColor"
			viewBox="0 0 24 24"
		>
			<path
				stroke-linecap="round"
				stroke-linejoin="round"
				stroke-width="2"
				d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
			/>
		</svg>

		<input
			bind:this={searchInput}
			bind:value={query}
			onkeydown={handleKeydown}
			type="text"
			placeholder="Search titles, people..."
			class="w-full h-12 bg-surface text-text pl-12 pr-12 rounded outline-none placeholder:text-text-muted focus:ring-1 focus:ring-white/30"
		/>

		<!-- Clear button -->
		{#if query.length > 0}
			<button
				onclick={clearQuery}
				class="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-text transition-colors"
			>
				<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M6 18L18 6M6 6l12 12"
					/>
				</svg>
			</button>
		{/if}
	</div>

	<!-- Loading spinner -->
	{#if loading}
		<div class="flex justify-center py-16">
			<div class="w-8 h-8 border-2 border-text-muted border-t-primary rounded-full animate-spin"></div>
		</div>

	<!-- No results -->
	{:else if noResults && query.trim().length > 0}
		<div class="text-center py-16">
			<p class="text-text-muted text-lg">No results for '<span class="text-text">{query.trim()}</span>'</p>
		</div>

	<!-- Search results -->
	{:else if results && query.trim().length > 0}
		<div class="space-y-10">
			<!-- Movies -->
			{#if results.movies.length > 0}
				<section>
					<h2 class="text-text text-xl font-semibold mb-4">Movies</h2>
					<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
						{#each results.movies as title, i}
							<TitleCard {title} index={i} totalCards={results.movies.length} />
						{/each}
					</div>
				</section>
			{/if}

			<!-- TV Shows -->
			{#if results.series.length > 0}
				<section>
					<h2 class="text-text text-xl font-semibold mb-4">TV Shows</h2>
					<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
						{#each results.series as title, i}
							<TitleCard {title} index={i} totalCards={results.series.length} />
						{/each}
					</div>
				</section>
			{/if}

			<!-- People -->
			{#if results.people.length > 0}
				<section>
					<h2 class="text-text text-xl font-semibold mb-4">People</h2>
					<div class="flex gap-6 overflow-x-auto pb-4">
						{#each results.people as person}
							<div class="flex flex-col items-center gap-2 shrink-0">
								{#if person.photo_url}
									<img
										src={person.photo_url}
										alt={person.name}
										class="w-20 h-20 rounded-full object-cover"
									/>
								{:else}
									<div class="w-20 h-20 rounded-full bg-surface flex items-center justify-center">
										<span class="text-text-muted text-xl font-semibold">
											{person.name.charAt(0).toUpperCase()}
										</span>
									</div>
								{/if}
								<span class="text-text text-sm text-center max-w-[80px] truncate">{person.name}</span>
							</div>
						{/each}
					</div>
				</section>
			{/if}
		</div>

	<!-- Empty query: show search history -->
	{:else if query.trim().length === 0 && searchHistory.length > 0}
		<div class="max-w-3xl mx-auto">
			<h2 class="text-text-muted text-sm font-semibold uppercase tracking-wider mb-4">Recent Searches</h2>
			<div class="flex flex-wrap gap-2">
				{#each searchHistory as item}
					<div class="group flex items-center gap-1 bg-surface hover:bg-surface-hover rounded-full px-4 py-2 transition-colors">
						<button
							onclick={() => handleChipClick(item.query)}
							class="text-text text-sm"
						>
							{item.query}
						</button>
						<button
							onclick={() => deleteHistoryItem(item)}
							class="text-text-muted hover:text-text transition-colors ml-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
						>
							<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
							</svg>
						</button>
					</div>
				{/each}
			</div>
		</div>
	{/if}
</div>
