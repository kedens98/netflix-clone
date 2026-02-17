<script lang="ts">
	import type { Title } from '$lib/types';

	let { title, rank } = $props<{
		title: Title;
		rank: number;
	}>();

	let isExpanded = $state(false);
	let hoverTimeout: number | null = $state(null);
	let imageError = $state(false);

	// Generate random match percentage (65-99%)
	const matchPercentage = Math.floor(Math.random() * 35) + 65;

	function handleMouseEnter() {
		// 300ms delay before expanding
		hoverTimeout = window.setTimeout(() => {
			isExpanded = true;
		}, 300);
	}

	function handleMouseLeave() {
		if (hoverTimeout) {
			clearTimeout(hoverTimeout);
			hoverTimeout = null;
		}
		isExpanded = false;
	}

	function handleImageError() {
		imageError = true;
	}

	// Format duration (minutes to hours/minutes)
	function formatDuration(minutes: number): string {
		if (minutes < 60) return `${minutes}m`;
		const hours = Math.floor(minutes / 60);
		const mins = minutes % 60;
		return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
	}
</script>

<a
	href="/title/{title.id}"
	class="group relative block transition-all duration-300 ease-out {isExpanded
		? 'z-50 scale-110'
		: 'z-0'}"
	onmouseenter={handleMouseEnter}
	onmouseleave={handleMouseLeave}
>
	<div class="relative flex items-center">
		<!-- Large ranking number -->
		<div class="relative z-10 flex-none w-16 sm:w-20">
			<svg viewBox="0 0 100 150" class="w-full h-auto">
				<!-- Stroke/outline -->
				<text
					x="50"
					y="120"
					text-anchor="middle"
					font-size="140"
					font-weight="900"
					fill="transparent"
					stroke="#141414"
					stroke-width="12"
					class="select-none"
				>
					{rank}
				</text>
				<!-- Main number -->
				<text
					x="50"
					y="120"
					text-anchor="middle"
					font-size="140"
					font-weight="900"
					fill="#e5e5e5"
					class="select-none"
				>
					{rank}
				</text>
			</svg>
		</div>

		<!-- Poster card -->
		<div class="relative aspect-[2/3] flex-none -ml-6 rounded overflow-hidden w-28 sm:w-36">
			{#if imageError}
				<!-- Fallback placeholder -->
				<div
					class="w-full h-full bg-[#2a2a2a] flex items-center justify-center p-3 text-center"
				>
					<span class="text-[var(--color-text-muted)] text-xs font-medium line-clamp-3">
						{title.name}
					</span>
				</div>
			{:else}
				<!-- Poster image -->
				<img
					src={title.poster_url}
					alt={title.name}
					class="w-full h-full object-cover"
					loading="lazy"
					onerror={handleImageError}
				/>
			{/if}

			<!-- Mobile persistent metadata overlay -->
			<div class="absolute inset-x-0 bottom-0 md:hidden bg-gradient-to-t from-black/90 via-black/50 to-transparent p-2 pt-6">
				<div class="flex items-center gap-1.5 text-[9px] text-[var(--color-text)]">
					<span class="px-1 py-0.5 border border-[var(--color-text-muted)] text-[var(--color-text-muted)] font-medium">
						{title.maturity_rating}
					</span>
					<span class="text-[var(--color-text-muted)]">
						{formatDuration(title.duration)}
					</span>
				</div>
			</div>

			<!-- Expanded overlay metadata (desktop hover) -->
			{#if isExpanded}
				<div
					class="absolute inset-0 hidden md:flex bg-gradient-to-t from-black via-black/60 to-transparent flex-col justify-end p-3 gap-2"
				>
					<!-- Action buttons -->
					<div class="flex items-center gap-2">
						<!-- Play button -->
						<button
							class="w-7 h-7 rounded-full bg-white hover:bg-white/90 flex items-center justify-center transition-colors"
							onclick={(e) => {
								e.preventDefault();
								e.stopPropagation();
							}}
						>
							<svg class="w-3.5 h-3.5 text-black ml-0.5" fill="currentColor" viewBox="0 0 24 24">
								<path d="M8 5v14l11-7z" />
							</svg>
						</button>

						<!-- Add to list button -->
						<button
							class="w-7 h-7 rounded-full border-2 border-white/60 hover:border-white bg-black/40 hover:bg-black/60 flex items-center justify-center transition-all"
							onclick={(e) => {
								e.preventDefault();
								e.stopPropagation();
							}}
						>
							<svg class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
							</svg>
						</button>
					</div>

					<!-- Match percentage -->
					<div class="text-green-500 text-xs font-bold">{matchPercentage}% Match</div>

					<!-- Metadata row -->
					<div class="flex items-center gap-1.5 text-[9px] sm:text-xs text-[var(--color-text)]">
						<!-- Maturity rating badge -->
						<span class="px-1 py-0.5 border border-[var(--color-text-muted)] text-[var(--color-text-muted)] text-[8px] sm:text-[10px] font-medium">
							{title.maturity_rating}
						</span>

						<!-- Duration -->
						<span class="text-[var(--color-text-muted)]">
							{formatDuration(title.duration)}
						</span>
					</div>
				</div>
			{/if}
		</div>
	</div>
</a>
