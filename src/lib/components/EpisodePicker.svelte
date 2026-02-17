<script lang="ts">
	import type { Season } from '$lib/types';

	let { seasons, titleId }: { seasons: Season[]; titleId: string } = $props();

	let selectedSeasonIndex = $state(0);
	let selectedSeason = $derived(seasons[selectedSeasonIndex]);

	let imageErrors = $state<Set<string>>(new Set());

	function handleImageError(id: string) {
		imageErrors = new Set([...imageErrors, id]);
	}

	function formatDuration(minutes: number): string {
		if (minutes < 60) return `${minutes}m`;
		const hours = Math.floor(minutes / 60);
		const mins = minutes % 60;
		return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
	}
</script>

<section>
	{#if seasons.length === 0}
		<div class="py-12 text-center">
			<p class="text-text-muted text-lg">Coming Soon</p>
		</div>
	{:else}
		<!-- Season selector -->
		<div class="mb-6">
			<select
				bind:value={selectedSeasonIndex}
				class="bg-surface text-text border border-text-muted/30 rounded px-4 py-2 text-sm focus:outline-none focus:border-text-muted appearance-none cursor-pointer pr-8"
				style="background-image: url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%23808080' viewBox='0 0 24 24'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E&quot;); background-repeat: no-repeat; background-position: right 0.75rem center;"
			>
				{#each seasons as season, i}
					<option value={i}>{season.name}</option>
				{/each}
			</select>
		</div>

		<!-- Episode list -->
		<div class="flex flex-col gap-4">
			{#each selectedSeason.episodes as episode (episode.id)}
				<a
					href="/watch/{titleId}?episode={episode.id}"
					class="flex flex-col sm:flex-row gap-3 sm:gap-4 p-3 sm:p-4 rounded hover:bg-surface-hover transition-colors group"
				>
					<!-- Episode number + title (mobile inline header) -->
					<div class="flex items-center gap-2 sm:hidden">
						<span class="text-text-muted text-lg font-medium">{episode.episode_number}.</span>
						<h4 class="text-text font-medium truncate">{episode.name}</h4>
						<span class="text-text-muted text-sm flex-none ml-auto">{formatDuration(episode.duration)}</span>
					</div>

					<!-- Episode number (desktop only) -->
					<div class="hidden sm:flex flex-none w-8 items-center justify-center">
						<span class="text-text-muted text-xl font-medium">{episode.episode_number}</span>
					</div>

					<!-- Thumbnail -->
					<div class="flex-none w-full sm:w-32 md:w-40 aspect-video rounded overflow-hidden bg-surface relative">
						{#if imageErrors.has(episode.id)}
							<div class="w-full h-full flex items-center justify-center">
								<svg class="w-8 h-8 text-text-muted" fill="currentColor" viewBox="0 0 24 24">
									<path d="M8 5v14l11-7z" />
								</svg>
							</div>
						{:else}
							<img
								src={episode.thumbnail_url}
								alt={episode.name}
								class="w-full h-full object-cover"
								onerror={() => handleImageError(episode.id)}
							/>
						{/if}
						<!-- Play icon overlay on hover -->
						<div class="absolute inset-0 flex items-center justify-center bg-black/50 opacity-50 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
							<svg class="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
								<path d="M8 5v14l11-7z" />
							</svg>
						</div>
					</div>

					<!-- Info (hidden on mobile since title/duration shown above) -->
					<div class="flex-1 min-w-0">
						<div class="hidden sm:flex items-center justify-between mb-1">
							<h4 class="text-text font-medium truncate">{episode.name}</h4>
							<span class="text-text-muted text-sm flex-none ml-2">{formatDuration(episode.duration)}</span>
						</div>
						<p class="text-text-muted text-sm line-clamp-2">{episode.description}</p>
					</div>
				</a>
			{/each}
		</div>
	{/if}
</section>
