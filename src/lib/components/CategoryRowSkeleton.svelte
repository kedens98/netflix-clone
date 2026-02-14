<div class="py-8">
	<!-- Title skeleton -->
	<div class="px-4 md:px-8 mb-4">
		<div class="h-7 w-48 bg-[var(--color-surface)] rounded animate-pulse"></div>
	</div>

	<!-- Cards skeleton -->
	<div class="flex gap-2 px-4 md:px-8 overflow-hidden">
		{#each Array(6) as _, i (i)}
			<div class="flex-none w-36 md:w-44 lg:w-52">
				<div class="aspect-[2/3] bg-[var(--color-surface)] rounded animate-pulse"></div>
			</div>
		{/each}
	</div>
</div>
