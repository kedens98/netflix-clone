<script lang="ts">
	import type { TitleDetail } from '$lib/types';
	import CastSection from '$lib/components/CastSection.svelte';
	import EpisodePicker from '$lib/components/EpisodePicker.svelte';
	import TitleCard from '$lib/components/TitleCard.svelte';
	import WatchlistButton from '$lib/components/WatchlistButton.svelte';
	import RatingButtons from '$lib/components/RatingButtons.svelte';

	let { data } = $props<{
		data: {
			title: TitleDetail | null;
			isInWatchlist: boolean;
			userRating: 'up' | 'down' | null;
		};
	}>();

	type Tab = 'overview' | 'episodes' | 'similar' | 'trailers';
	let activeTab = $state<Tab>('overview');
	let scrollY = $state(0);

	let title = $derived(data.title);
	let isSeries = $derived(title?.type === 'series');

	// Available tabs depend on whether it's a series
	let tabs = $derived<{ id: Tab; label: string }[]>(
		[
			{ id: 'overview' as Tab, label: 'Overview' },
			...(isSeries ? [{ id: 'episodes' as Tab, label: 'Episodes' }] : []),
			{ id: 'similar' as Tab, label: 'More Like This' },
			{ id: 'trailers' as Tab, label: 'Trailers & More' }
		]
	);

	function formatDuration(minutes: number): string {
		if (minutes < 60) return `${minutes}m`;
		const hours = Math.floor(minutes / 60);
		const mins = minutes % 60;
		return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
	}

	function formatSeasonCount(count: number): string {
		return count === 1 ? '1 Season' : `${count} Seasons`;
	}
</script>

<svelte:window bind:scrollY />

{#if !title}
	<!-- Error state -->
	<div class="min-h-screen flex flex-col items-center justify-center px-4">
		<svg class="w-16 h-16 text-text-muted mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
		</svg>
		<h1 class="text-2xl font-bold text-text mb-2">Title Not Found</h1>
		<p class="text-text-muted mb-6">The title you're looking for doesn't exist or has been removed.</p>
		<a href="/" class="px-6 py-2 bg-primary hover:bg-primary-hover text-white font-semibold rounded transition-colors">
			Go Home
		</a>
	</div>
{:else}
	<!-- Parallax hero backdrop -->
	<div class="relative w-full h-[50vh] sm:h-[60vh] lg:h-[70vh] min-h-[250px] sm:min-h-[350px] lg:min-h-[400px] overflow-hidden">
		<div
			class="absolute inset-0 will-change-transform"
			style="transform: translateY({scrollY * 0.3}px);"
		>
			<img
				src={title.backdrop_url}
				alt={title.name}
				class="w-full h-full object-cover"
			/>
		</div>

		<!-- Gradient overlays -->
		<div class="absolute inset-0 bg-gradient-to-t from-bg via-bg/60 to-transparent"></div>
		<div class="absolute inset-0 bg-gradient-to-r from-bg/70 via-transparent to-transparent"></div>

		<!-- Hero content -->
		<div class="absolute bottom-0 left-0 right-0 px-6 md:px-12 lg:px-16 pb-8">
			<h1 class="text-3xl md:text-5xl lg:text-6xl font-bold text-text mb-3 drop-shadow-lg">
				{title.name}
			</h1>

			<!-- Metadata row -->
			<div class="flex flex-wrap items-center gap-3 text-sm text-text-muted mb-5">
				<span class="text-green-500 font-semibold">{Math.floor(Math.random() * 35) + 65}% Match</span>
				<span>{title.release_year}</span>
				<span class="px-1.5 py-0.5 border border-text-muted text-xs">
					{title.maturity_rating}
				</span>
				{#if isSeries}
					<span>{formatSeasonCount(title.seasons.length)}</span>
				{:else}
					<span>{formatDuration(title.duration)}</span>
				{/if}
			</div>

			<!-- Action buttons -->
			<div class="flex gap-3 items-center">
				<a
					href="/watch/{title.id}"
					class="px-6 py-2.5 md:px-8 md:py-3 bg-white text-black font-semibold rounded hover:bg-white/90 transition-colors flex items-center gap-2"
				>
					<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
						<path d="M8 5v14l11-7z" />
					</svg>
					Play
				</a>
				<WatchlistButton titleId={title.id} isInWatchlist={data.isInWatchlist} />
			</div>

			<!-- Rating buttons -->
			<div class="mt-4">
				<RatingButtons titleId={title.id} userRating={data.userRating} />
			</div>
		</div>
	</div>

	<!-- Tab navigation -->
	<div class="sticky top-0 z-30 bg-bg/95 backdrop-blur-sm border-b border-white/10">
		<nav class="flex gap-1 px-6 md:px-12 lg:px-16 overflow-x-auto scrollbar-hide">
			{#each tabs as tab}
				<button
					class="px-4 py-3 text-sm font-medium transition-colors relative whitespace-nowrap {activeTab === tab.id
						? 'text-text'
						: 'text-text-muted hover:text-text'}"
					onclick={() => (activeTab = tab.id)}
				>
					{tab.label}
					{#if activeTab === tab.id}
						<div class="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"></div>
					{/if}
				</button>
			{/each}
		</nav>
	</div>

	<!-- Tab content -->
	<div class="px-6 md:px-12 lg:px-16 py-8">
		{#if activeTab === 'overview'}
			<!-- Description -->
			<p class="text-text text-base md:text-lg max-w-3xl mb-8 leading-relaxed">
				{title.description}
			</p>

			<!-- Cast section -->
			{#if title.cast.length > 0}
				<div class="mb-8">
					<CastSection cast={title.cast} />
				</div>
			{/if}

			<!-- Genre tags -->
			{#if title.genres.length > 0}
				<div class="mb-8">
					<h3 class="text-text text-lg font-semibold mb-3">Genres</h3>
					<div class="flex flex-wrap gap-2">
						{#each title.genres as genre (genre.id)}
							<a
								href="/browse/genre/{genre.id}"
								class="px-3 py-1.5 bg-surface hover:bg-surface-hover text-text-muted text-sm rounded-full transition-colors"
							>
								{genre.name}
							</a>
						{/each}
					</div>
				</div>
			{/if}

		{:else if activeTab === 'episodes'}
			<EpisodePicker seasons={title.seasons} titleId={title.id} />

		{:else if activeTab === 'similar'}
			{#if title.similarTitles.length > 0}
				<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
					{#each title.similarTitles as similar, i (similar.id)}
						<TitleCard title={similar} index={i} totalCards={title.similarTitles.length} />
					{/each}
				</div>
			{:else}
				<p class="text-text-muted text-center py-12">No similar titles found.</p>
			{/if}

		{:else if activeTab === 'trailers'}
			<div class="flex flex-col items-center justify-center py-16">
				<svg class="w-12 h-12 text-text-muted mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" />
				</svg>
				<p class="text-text-muted text-lg">No trailers available yet.</p>
			</div>
		{/if}
	</div>
{/if}
