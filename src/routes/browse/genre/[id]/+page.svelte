<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import TitleCard from '$lib/components/TitleCard.svelte';
	import type { Title } from '$lib/types';

	let { data } = $props();

	let titles: Title[] = $derived(data.titles);
	let genreName: string = $derived(data.genreName);
	let filters = $derived(data.filters);

	let selectedYear = $derived($page.url.searchParams.get('year') || '');
	let selectedRating = $derived($page.url.searchParams.get('rating') || '');
	let selectedSort = $derived($page.url.searchParams.get('sort') || 'name');

	function updateFilter(key: string, value: string) {
		const params = new URLSearchParams($page.url.searchParams);
		if (value) {
			params.set(key, value);
		} else {
			params.delete(key);
		}
		goto(`?${params.toString()}`, { replaceState: true, keepFocus: true });
	}
</script>

<div class="min-h-screen pt-20 px-4 md:px-12">
	<!-- Header -->
	<h1 class="text-3xl md:text-4xl font-bold text-text mb-6">{genreName}</h1>

	<!-- Filter Bar -->
	<div class="flex flex-wrap items-center gap-3 mb-8">
		<!-- Year filter -->
		{#if filters.years.length > 0}
			<select
				class="bg-surface text-text border border-text-muted/30 rounded px-3 py-2 text-sm focus:outline-none focus:border-white"
				value={selectedYear}
				onchange={(e) => updateFilter('year', e.currentTarget.value)}
			>
				<option value="">All Years</option>
				{#each filters.years as year}
					<option value={String(year)}>{year}</option>
				{/each}
			</select>
		{/if}

		<!-- Rating filter -->
		{#if filters.ratings.length > 0}
			<select
				class="bg-surface text-text border border-text-muted/30 rounded px-3 py-2 text-sm focus:outline-none focus:border-white"
				value={selectedRating}
				onchange={(e) => updateFilter('rating', e.currentTarget.value)}
			>
				<option value="">All Ratings</option>
				{#each filters.ratings as rating}
					<option value={rating}>{rating}</option>
				{/each}
			</select>
		{/if}

		<!-- Sort -->
		<select
			class="bg-surface text-text border border-text-muted/30 rounded px-3 py-2 text-sm focus:outline-none focus:border-white"
			value={selectedSort}
			onchange={(e) => updateFilter('sort', e.currentTarget.value)}
		>
			<option value="name">A-Z</option>
			<option value="year">Year</option>
			<option value="trending">Trending</option>
		</select>
	</div>

	<!-- Title Grid -->
	{#if titles.length > 0}
		<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 md:gap-3">
			{#each titles as title, i}
				<TitleCard {title} index={i} totalCards={titles.length} />
			{/each}
		</div>
	{:else}
		<div class="flex flex-col items-center justify-center py-24 text-text-muted">
			<svg class="w-16 h-16 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
			</svg>
			<p class="text-lg font-medium">No titles found</p>
			<p class="text-sm mt-1">Try adjusting your filters</p>
		</div>
	{/if}
</div>
