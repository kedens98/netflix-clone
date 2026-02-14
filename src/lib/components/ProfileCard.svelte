<script lang="ts">
	let {
		name,
		avatar,
		editing = false,
		isAdd = false,
		type = 'submit',
		onclick
	}: {
		name: string;
		avatar: string;
		editing?: boolean;
		isAdd?: boolean;
		type?: 'submit' | 'button';
		onclick?: () => void;
	} = $props();
</script>

<button
	{type}
	class="group flex flex-col items-center gap-2 cursor-pointer"
	{onclick}
>
	<div
		class="relative w-20 h-20 sm:w-24 sm:h-24 md:w-[120px] md:h-[120px] rounded overflow-hidden border-2 transition-all duration-200 {editing
			? 'border-text-muted'
			: 'border-transparent group-hover:border-text group-hover:scale-105'}"
	>
		{#if isAdd}
			<div class="w-full h-full bg-surface flex items-center justify-center">
				<svg class="w-12 h-12 text-text-muted group-hover:text-text transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 4v16m8-8H4" />
				</svg>
			</div>
		{:else}
			<img
				src={avatar}
				alt={name}
				class="w-full h-full object-cover"
			/>
			{#if editing}
				<div class="absolute inset-0 bg-black/50 flex items-center justify-center">
					<svg class="w-8 h-8 text-text" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
					</svg>
				</div>
			{/if}
		{/if}
	</div>
	<span class="text-text-muted text-xs sm:text-sm group-hover:text-text transition-colors">
		{name}
	</span>
</button>
