<script lang="ts">
	import type { Title, CategoryRowData } from '$lib/types';
	import HeroBanner from '$lib/components/HeroBanner.svelte';
	import HeroBannerSkeleton from '$lib/components/HeroBannerSkeleton.svelte';
	import CategoryRow from '$lib/components/CategoryRow.svelte';
	import CategoryRowSkeleton from '$lib/components/CategoryRowSkeleton.svelte';
	import Top10Row from '$lib/components/Top10Row.svelte';
	import ContinueWatchingCard from '$lib/components/ContinueWatchingCard.svelte';

	let { data } = $props();

	let featuredTitles: Title[] = $derived(data.featuredTitles ?? []);
	let top10Titles: Title[] = $derived(data.top10Titles ?? []);
	let categoryRows: CategoryRowData[] = $derived(
		(data.categoryRows ?? []).filter((row: CategoryRowData) => row.titles.length > 0)
	);
	let continueWatching = $derived(
		(data.continueWatching ?? []) as { title: Title; progress_percent: number }[]
	);
	let myList: Title[] = $derived(data.myList ?? []);

	let hasData = $derived(
		featuredTitles.length > 0 || top10Titles.length > 0 || categoryRows.length > 0
	);
</script>

<div class="min-h-screen">
	{#if hasData}
		<!-- Hero Banner -->
		{#if featuredTitles.length > 0}
			<HeroBanner titles={featuredTitles} />
		{:else}
			<HeroBannerSkeleton />
		{/if}

		<!-- Content rows (overlap the hero bottom slightly) -->
		<div class="relative z-10 -mt-24 pb-16">
			<!-- Continue Watching Row -->
			{#if continueWatching.length > 0}
				<div class="group relative py-8">
					<h2 class="text-[var(--color-text)] text-xl md:text-2xl font-semibold mb-4 px-4 md:px-8">
						Continue Watching
					</h2>
					<div class="flex gap-2 overflow-x-scroll scrollbar-hide px-4 md:px-8 snap-x snap-mandatory">
						{#each continueWatching as item (item.title.id)}
							<div class="snap-start">
								<ContinueWatchingCard title={item.title} progressPercent={item.progress_percent} />
							</div>
						{/each}
					</div>
				</div>
			{/if}

			<!-- Top 10 Row -->
			{#if top10Titles.length > 0}
				<Top10Row titles={top10Titles} />
			{/if}

			<!-- My List Row -->
			{#if myList.length > 0}
				<CategoryRow title="My List" titles={myList} />
			{/if}

			<!-- Category rows by genre -->
			{#each categoryRows as row (row.genre.id)}
				<CategoryRow title={row.genre.name} titles={row.titles} />
			{/each}
		</div>
	{:else}
		<!-- Loading state: no data from PocketBase -->
		<HeroBannerSkeleton />
		<div class="relative z-10 -mt-24 pb-16">
			{#each Array(5) as _}
				<CategoryRowSkeleton />
			{/each}
		</div>
	{/if}
</div>

<style>
	.scrollbar-hide::-webkit-scrollbar {
		display: none;
	}
	.scrollbar-hide {
		-ms-overflow-style: none;
		scrollbar-width: none;
	}
</style>
