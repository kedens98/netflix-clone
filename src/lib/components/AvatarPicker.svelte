<script lang="ts">
	import { AVATAR_OPTIONS } from '$lib/auth';

	let { selected = '', onselect }: { selected?: string; onselect: (url: string) => void } = $props();
</script>

<div class="grid grid-cols-4 gap-3 sm:grid-cols-6">
	{#each AVATAR_OPTIONS as url}
		<button
			type="button"
			class="w-16 h-16 rounded overflow-hidden border-2 transition-all duration-150 hover:scale-110 {selected === url
				? 'border-text scale-105'
				: 'border-transparent'}"
			onclick={() => onselect(url)}
		>
			<img src={url} alt="Avatar option" class="w-full h-full object-cover" />
		</button>
	{/each}
</div>
