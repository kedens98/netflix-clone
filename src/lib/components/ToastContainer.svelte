<script lang="ts">
	import { getToasts, removeToast } from '$lib/stores/toasts.svelte';
	import Toast from './Toast.svelte';

	let toasts = $derived(getToasts());
</script>

<div class="fixed bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-50 flex flex-col items-center sm:items-end gap-3 pointer-events-none">
	{#each toasts as toast (toast.id)}
		<Toast
			message={toast.message}
			type={toast.type}
			titleName={toast.titleName}
			duration={toast.duration}
			onclose={() => removeToast(toast.id)}
		/>
	{/each}
</div>
