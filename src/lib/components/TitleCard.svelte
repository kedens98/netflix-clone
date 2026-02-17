<script lang="ts">
	import type { Title } from '$lib/types';

	let { title, index = 0, totalCards = 6 } = $props<{
		title: Title;
		index?: number;
		totalCards?: number;
	}>();

	let isExpanded = $state(false);
	let hoverTimeout: number | null = $state(null);
	let imageError = $state(false);

	// Determine expand direction based on card position
	let expandDirection = $derived(() => {
		if (totalCards <= 1) return 'center';
		const position = index / (totalCards - 1);
		if (position < 0.2) return 'right';
		if (position > 0.8) return 'left';
		return 'center';
	});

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
		? 'z-50 md:scale-[1.3]'
		: 'z-0'} {isExpanded && expandDirection() === 'left'
		? 'origin-right'
		: isExpanded && expandDirection() === 'right'
			? 'origin-left'
			: 'origin-center'}"
	onmouseenter={handleMouseEnter}
	onmouseleave={handleMouseLeave}
>
	<div class="relative aspect-[2/3] rounded overflow-hidden">
		{#if imageError}
			<!-- Fallback placeholder -->
			<div
				class="w-full h-full bg-[#2a2a2a] flex items-center justify-center p-4 text-center"
			>
				<span class="text-[var(--color-text-muted)] text-sm font-medium line-clamp-3">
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
			<div class="flex items-center gap-1.5 text-[10px] text-[var(--color-text)]">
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
						class="w-8 h-8 rounded-full bg-white hover:bg-white/90 flex items-center justify-center transition-colors"
						onclick={(e) => {
							e.preventDefault();
							e.stopPropagation();
						}}
					>
						<svg class="w-4 h-4 text-black ml-0.5" fill="currentColor" viewBox="0 0 24 24">
							<path d="M8 5v14l11-7z" />
						</svg>
					</button>

					<!-- Add to list button -->
					<button
						class="w-8 h-8 rounded-full border-2 border-white/60 hover:border-white bg-black/40 hover:bg-black/60 flex items-center justify-center transition-all"
						onclick={(e) => {
							e.preventDefault();
							e.stopPropagation();
						}}
					>
						<svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
						</svg>
					</button>
				</div>

				<!-- Match percentage -->
				<div class="text-green-500 text-sm font-bold">{matchPercentage}% Match</div>

				<!-- Metadata row -->
				<div class="flex items-center gap-2 text-xs text-[var(--color-text)]">
					<!-- Maturity rating badge -->
					<span class="px-1.5 py-0.5 border border-[var(--color-text-muted)] text-[var(--color-text-muted)] text-[10px] sm:text-xs font-medium">
						{title.maturity_rating}
					</span>

					<!-- Duration -->
					<span class="text-[var(--color-text-muted)]">
						{formatDuration(title.duration)}
					</span>
				</div>

				<!-- Type badge -->
				<div class="flex items-center gap-1.5">
					<span class="px-2 py-0.5 rounded-sm bg-[var(--color-surface)] text-[var(--color-text-muted)] text-[10px] sm:text-xs font-medium uppercase tracking-wide">
						{title.type}
					</span>
				</div>
			</div>
		{/if}
	</div>
</a>
