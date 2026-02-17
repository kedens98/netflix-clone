<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import Navbar from '$lib/components/Navbar.svelte';
	import ToastContainer from '$lib/components/ToastContainer.svelte';
	import { page } from '$app/stores';
	import type { Profile } from '$lib/types';

	let { children } = $props();

	let user = $derived($page.data.user ?? null);
	let activeProfile = $derived($page.data.activeProfile as Profile | null);
	let pathname = $derived($page.url.pathname);
	let showNavbar = $derived(!pathname.startsWith('/auth') && !pathname.startsWith('/profiles') && !pathname.startsWith('/watch'));
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="min-h-screen bg-bg">
	{#if showNavbar}
		<Navbar {user} {activeProfile} />
	{/if}
	<main class={showNavbar ? 'pt-16' : ''}>
		{@render children()}
	</main>
	{#if user}
		<ToastContainer />
	{/if}
</div>
