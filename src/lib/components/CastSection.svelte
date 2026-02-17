<script lang="ts">
	import type { CastMember } from '$lib/types';

	let { cast }: { cast: CastMember[] } = $props();

	let imageErrors = $state<Set<string>>(new Set());

	function handleImageError(id: string) {
		imageErrors = new Set([...imageErrors, id]);
	}
</script>

<section>
	<h3 class="text-text text-lg font-semibold mb-4">Cast</h3>
	<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-3">
		{#each cast as member (member.id)}
			<div class="text-center">
				<div class="relative aspect-square rounded overflow-hidden bg-surface mb-2">
					{#if imageErrors.has(member.id)}
						<!-- Person silhouette fallback -->
						<div class="w-full h-full flex items-center justify-center bg-surface">
							<svg class="w-12 h-12 text-text-muted" fill="currentColor" viewBox="0 0 24 24">
								<path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
							</svg>
						</div>
					{:else}
						<img
							src={member.photo_url}
							alt={member.name}
							class="w-full h-full object-cover"
							onerror={() => handleImageError(member.id)}
						/>
					{/if}
				</div>
				<p class="text-text text-sm font-medium truncate">{member.name}</p>
				{#if member.character_name}
					<p class="text-text-muted text-xs truncate">{member.character_name}</p>
				{/if}
			</div>
		{/each}
	</div>
</section>
