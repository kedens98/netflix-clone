<script lang="ts">
	import type { Title } from '$lib/types';
	import TitleCard from './TitleCard.svelte';

	let { title, titles } = $props<{
		title: string;
		titles: Title[];
	}>();

	let scrollContainer: HTMLDivElement | null = $state(null);
	let isHovered = $state(false);
	let canScrollLeft = $state(false);
	let canScrollRight = $state(false);
	let isDragging = $state(false);
	let dragStartX = $state(0);
	let scrollStartX = $state(0);

	// Update scroll button visibility
	function updateScrollButtons() {
		if (!scrollContainer) return;
		canScrollLeft = scrollContainer.scrollLeft > 0;
		canScrollRight =
			scrollContainer.scrollLeft < scrollContainer.scrollWidth - scrollContainer.clientWidth - 1;
	}

	// Scroll left by ~5 card widths
	function scrollLeft() {
		if (!scrollContainer) return;
		const scrollAmount = scrollContainer.clientWidth * 0.8; // ~5 cards
		scrollContainer.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
	}

	// Scroll right by ~5 card widths
	function scrollRight() {
		if (!scrollContainer) return;
		const scrollAmount = scrollContainer.clientWidth * 0.8;
		scrollContainer.scrollBy({ left: scrollAmount, behavior: 'smooth' });
	}

	// Drag-to-scroll handlers
	function handleMouseDown(e: MouseEvent) {
		if (!scrollContainer) return;
		isDragging = true;
		dragStartX = e.pageX;
		scrollStartX = scrollContainer.scrollLeft;
		scrollContainer.style.cursor = 'grabbing';
		scrollContainer.style.userSelect = 'none';
	}

	function handleMouseMove(e: MouseEvent) {
		if (!isDragging || !scrollContainer) return;
		e.preventDefault();
		const dx = e.pageX - dragStartX;
		scrollContainer.scrollLeft = scrollStartX - dx;
	}

	function handleMouseUp() {
		if (!scrollContainer) return;
		isDragging = false;
		scrollContainer.style.cursor = 'grab';
		scrollContainer.style.userSelect = '';
	}

	function handleMouseLeave() {
		if (isDragging) {
			handleMouseUp();
		}
		isHovered = false;
	}

	// Mount scroll listeners
	$effect(() => {
		if (!scrollContainer) return;

		updateScrollButtons();
		scrollContainer.addEventListener('scroll', updateScrollButtons);

		return () => {
			scrollContainer?.removeEventListener('scroll', updateScrollButtons);
		};
	});
</script>

<svelte:window onmouseup={handleMouseUp} onmousemove={handleMouseMove} />

<div class="group relative py-8" onmouseenter={() => (isHovered = true)} onmouseleave={handleMouseLeave}>
	<!-- Genre title -->
	<h2 class="text-[var(--color-text)] text-xl md:text-2xl font-semibold mb-4 px-4 md:px-8">
		{title}
	</h2>

	<!-- Scroll container -->
	<div class="relative">
		<!-- Left arrow -->
		{#if canScrollLeft && isHovered}
			<button
				class="absolute left-0 top-0 bottom-0 z-40 w-12 md:w-16 bg-black/60 hover:bg-black/80 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
				onclick={scrollLeft}
			>
				<svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
				</svg>
			</button>
		{/if}

		<!-- Cards container -->
		<div
			bind:this={scrollContainer}
			class="flex gap-2 overflow-x-scroll scrollbar-hide px-4 md:px-8 cursor-grab active:cursor-grabbing snap-x snap-mandatory"
			onmousedown={handleMouseDown}
		>
			{#each titles as titleItem, i (titleItem.id)}
				<div class="flex-none w-36 md:w-44 lg:w-52 snap-start">
					<TitleCard title={titleItem} index={i} totalCards={titles.length} />
				</div>
			{/each}
		</div>

		<!-- Right edge fade gradient -->
		<div class="absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-[var(--color-bg)] to-transparent pointer-events-none z-10"></div>

		<!-- Right arrow -->
		{#if canScrollRight && isHovered}
			<button
				class="absolute right-0 top-0 bottom-0 z-40 w-12 md:w-16 bg-black/60 hover:bg-black/80 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
				onclick={scrollRight}
			>
				<svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
				</svg>
			</button>
		{/if}
	</div>
</div>

<style>
	/* Hide scrollbar */
	.scrollbar-hide::-webkit-scrollbar {
		display: none;
	}
	.scrollbar-hide {
		-ms-overflow-style: none;
		scrollbar-width: none;
	}
</style>
