<script lang="ts">
	import type { Title } from '$lib/types';
	import { onDestroy } from 'svelte';

	let { titles }: { titles: Title[] } = $props();

	let currentIndex = $state(0);
	let isPaused = $state(false);
	let intervalId: number | null = null;

	const currentTitle = $derived(titles[currentIndex]);

	// Auto-rotate slides every 8 seconds
	$effect(() => {
		if (titles.length <= 1 || isPaused) {
			if (intervalId !== null) {
				clearInterval(intervalId);
				intervalId = null;
			}
			return;
		}

		intervalId = setInterval(() => {
			currentIndex = (currentIndex + 1) % titles.length;
		}, 8000) as unknown as number;

		return () => {
			if (intervalId !== null) {
				clearInterval(intervalId);
			}
		};
	});

	onDestroy(() => {
		if (intervalId !== null) {
			clearInterval(intervalId);
		}
	});

	function goToSlide(index: number) {
		currentIndex = index;
	}

	function handleMouseEnter() {
		isPaused = true;
	}

	function handleMouseLeave() {
		isPaused = false;
	}
</script>

<div
	class="relative w-full h-[56.25vw] max-h-[90vh] min-h-[280px] overflow-hidden"
	onmouseenter={handleMouseEnter}
	onmouseleave={handleMouseLeave}
	ontouchstart={handleMouseEnter}
	ontouchend={() => setTimeout(handleMouseLeave, 5000)}
	role="region"
	aria-label="Featured titles carousel"
>
	{#each titles as title, index (title.id)}
		{#if index === currentIndex}
			<div
				class="absolute inset-0 transition-opacity duration-1000 ease-in-out"
				class:opacity-100={index === currentIndex}
				class:opacity-0={index !== currentIndex}
			>
				<!-- Backdrop image -->
				<img
					src={title.backdrop_url}
					alt={title.name}
					class="w-full h-full object-cover"
				/>

				<!-- Gradient overlays -->
				<div class="absolute inset-0 bg-gradient-to-t from-bg via-bg/50 to-transparent"></div>
				<div class="absolute inset-0 bg-gradient-to-r from-bg/80 via-transparent to-transparent"></div>

				<!-- Content -->
				<div class="absolute inset-0 flex items-center">
					<div class="w-full px-8 md:px-16 lg:px-24 max-w-screen-xl">
						<h1 class="text-4xl md:text-5xl lg:text-7xl font-bold mb-4 drop-shadow-lg">
							{title.name}
						</h1>

						<p class="text-base md:text-lg lg:text-xl text-text max-w-md mb-6 line-clamp-3 drop-shadow-md">
							{title.description}
						</p>

						<div class="flex gap-3">
							<button
								class="px-6 py-2 md:px-8 md:py-3 bg-white text-black font-semibold rounded hover:bg-white/90 transition-colors flex items-center gap-2"
							>
								<svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
									<path d="M8 5v14l11-7z" />
								</svg>
								Play
							</button>

							<button
								class="px-6 py-2 md:px-8 md:py-3 bg-white/30 text-white font-semibold rounded hover:bg-white/20 transition-colors flex items-center gap-2"
							>
								<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<circle cx="12" cy="12" r="10" stroke-width="2" />
									<path d="M12 8v8M12 16h.01" stroke-width="2" stroke-linecap="round" />
								</svg>
								More Info
							</button>
						</div>
					</div>
				</div>
			</div>
		{/if}
	{/each}

	<!-- Progress indicator dots -->
	{#if titles.length > 1}
		<div class="absolute bottom-8 right-8 flex gap-2">
			{#each titles as _, index}
				<button
					class="w-2 h-2 rounded-full transition-all duration-300"
					class:bg-text={index === currentIndex}
					class:bg-text-muted={index !== currentIndex}
					class:scale-125={index === currentIndex}
					onclick={() => goToSlide(index)}
					aria-label={`Go to slide ${index + 1}`}
				></button>
			{/each}
		</div>
	{/if}
</div>
