<script lang="ts">
	import type { Title } from '$lib/types';

	let { title, progressPercent } = $props<{
		title: Title;
		progressPercent: number;
	}>();

	let imageError = $state(false);
	let isHovered = $state(false);

	function handleImageError() {
		imageError = true;
	}
</script>

<a
	href="/watch/{title.id}"
	class="group relative block flex-none w-56 sm:w-64 md:w-72 lg:w-80"
	onmouseenter={() => (isHovered = true)}
	onmouseleave={() => (isHovered = false)}
>
	<div class="relative aspect-[16/9] rounded overflow-hidden bg-surface">
		{#if imageError}
			<div class="w-full h-full bg-surface flex items-center justify-center p-4 text-center">
				<span class="text-text-muted text-sm font-medium line-clamp-2">
					{title.name}
				</span>
			</div>
		{:else}
			<img
				src={title.backdrop_url}
				alt={title.name}
				class="w-full h-full object-cover"
				loading="lazy"
				onerror={handleImageError}
			/>
		{/if}

		<!-- Gradient overlay at bottom -->
		<div class="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent"></div>

		<!-- Title name at bottom left -->
		<div class="absolute bottom-3 left-3 right-3">
			<p class="text-white text-sm font-medium truncate">{title.name}</p>
		</div>

		<!-- Persistent small play icon on mobile -->
		<div class="absolute inset-0 flex items-center justify-center md:hidden pointer-events-none">
			<div class="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center">
				<svg class="w-4 h-4 text-black ml-0.5" fill="currentColor" viewBox="0 0 24 24">
					<path d="M8 5v14l11-7z" />
				</svg>
			</div>
		</div>

		<!-- Play icon overlay on hover (desktop) -->
		{#if isHovered}
			<div class="absolute inset-0 hidden md:flex items-center justify-center bg-black/30 transition-opacity">
				<div class="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
					<svg class="w-6 h-6 text-black ml-0.5" fill="currentColor" viewBox="0 0 24 24">
						<path d="M8 5v14l11-7z" />
					</svg>
				</div>
			</div>
		{/if}

		<!-- Progress bar at bottom -->
		<div class="absolute bottom-0 left-0 right-0 h-1 bg-white/30">
			<div
				class="h-full bg-primary"
				style="width: {progressPercent}%"
			></div>
		</div>
	</div>
</a>
