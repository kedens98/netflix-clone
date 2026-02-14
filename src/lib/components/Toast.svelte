<script lang="ts">
	import { fly } from 'svelte/transition';

	let {
		message,
		type = 'info',
		titleName,
		duration = 5000,
		onclose
	}: {
		message: string;
		type: 'info' | 'success' | 'warning';
		titleName?: string;
		duration?: number;
		onclose: () => void;
	} = $props();

	const borderColors: Record<string, string> = {
		info: 'border-l-blue-500',
		success: 'border-l-green-500',
		warning: 'border-l-yellow-500'
	};

	let borderColor = $derived(borderColors[type] ?? 'border-l-blue-500');

	const barColors: Record<string, string> = {
		info: 'bg-blue-500',
		success: 'bg-green-500',
		warning: 'bg-yellow-500'
	};

	let barColor = $derived(barColors[type] ?? 'bg-blue-500');
</script>

<div
	class="max-w-[calc(100vw-3rem)] sm:max-w-[350px] w-full bg-surface border-l-4 {borderColor} rounded shadow-lg overflow-hidden pointer-events-auto"
	transition:fly={{ x: 300, duration: 300 }}
	role="alert"
>
	<div class="flex items-start gap-3 p-3">
		<!-- Bell icon -->
		<svg
			class="w-5 h-5 text-text-muted shrink-0 mt-0.5"
			fill="none"
			stroke="currentColor"
			viewBox="0 0 24 24"
		>
			<path
				stroke-linecap="round"
				stroke-linejoin="round"
				stroke-width="2"
				d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
			/>
		</svg>

		<div class="flex-1 min-w-0">
			{#if titleName}
				<p class="text-sm font-semibold text-text truncate">{titleName}</p>
			{/if}
			<p class="text-sm text-text-muted">{message}</p>
		</div>

		<!-- Close button -->
		<button
			class="text-text-muted hover:text-text transition-colors shrink-0"
			onclick={onclose}
			aria-label="Dismiss notification"
		>
			<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M6 18L18 6M6 6l12 12"
				/>
			</svg>
		</button>
	</div>

	<!-- Auto-dismiss progress bar -->
	<div class="h-0.5 w-full bg-white/10">
		<div
			class="h-full {barColor} toast-progress"
			style="animation-duration: {duration}ms"
		></div>
	</div>
</div>

<style>
	@keyframes shrink {
		from {
			width: 100%;
		}
		to {
			width: 0%;
		}
	}

	.toast-progress {
		animation: shrink linear forwards;
	}
</style>
