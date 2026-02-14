<div
	class="relative w-full h-[56.25vw] max-h-[90vh] overflow-hidden bg-surface animate-pulse"
	role="status"
	aria-label="Loading featured content"
>
	<!-- Gradient overlays matching the real banner -->
	<div class="absolute inset-0 bg-gradient-to-t from-bg via-bg/50 to-transparent"></div>
	<div class="absolute inset-0 bg-gradient-to-r from-bg/80 via-transparent to-transparent"></div>

	<!-- Content skeleton -->
	<div class="absolute inset-0 flex items-center">
		<div class="w-full px-8 md:px-16 lg:px-24 max-w-screen-xl space-y-6">
			<!-- Title skeleton -->
			<div class="space-y-3">
				<div class="h-12 md:h-16 lg:h-20 bg-surface-hover rounded w-3/4 max-w-2xl"></div>
				<div class="h-12 md:h-16 lg:h-20 bg-surface-hover rounded w-1/2 max-w-xl"></div>
			</div>

			<!-- Description skeleton -->
			<div class="space-y-2 max-w-md">
				<div class="h-4 md:h-5 lg:h-6 bg-surface-hover rounded w-full"></div>
				<div class="h-4 md:h-5 lg:h-6 bg-surface-hover rounded w-5/6"></div>
				<div class="h-4 md:h-5 lg:h-6 bg-surface-hover rounded w-4/6"></div>
			</div>

			<!-- Buttons skeleton -->
			<div class="flex gap-3">
				<div class="h-10 md:h-12 w-32 md:w-40 bg-surface-hover rounded"></div>
				<div class="h-10 md:h-12 w-40 md:w-48 bg-surface-hover rounded"></div>
			</div>
		</div>
	</div>

	<!-- Progress dots skeleton -->
	<div class="absolute bottom-8 right-8 flex gap-2">
		{#each Array(5) as _}
			<div class="w-2 h-2 rounded-full bg-surface-hover"></div>
		{/each}
	</div>

	<!-- Screen reader text -->
	<span class="sr-only">Loading featured content...</span>
</div>

<style>
	@keyframes pulse {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.5;
		}
	}

	.animate-pulse {
		animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border-width: 0;
	}
</style>
