<script lang="ts">
	import { enhance } from '$app/forms';
	import ProfileCard from '$lib/components/ProfileCard.svelte';

	let { data } = $props();
</script>

<div class="min-h-screen flex flex-col items-center justify-center px-4">
	<!-- Logo -->
	<a href="/" class="text-primary text-4xl font-bold tracking-wider mb-8">
		KFLIX
	</a>

	<!-- Heading -->
	<h1 class="text-3xl md:text-4xl font-medium text-text mb-10">
		Who's watching?
	</h1>

	<!-- Profile grid -->
	<div class="flex flex-wrap items-center justify-center gap-6 mb-10">
		{#each data.profiles as profile (profile.id)}
			<form method="POST" action="?/select" use:enhance>
				<input type="hidden" name="profileId" value={profile.id} />
				<ProfileCard
					name={profile.name}
					avatar={profile.avatar}
					onclick={undefined}
				/>
			</form>
		{/each}

		{#if data.profiles.length < 5}
			<a href="/profiles/manage?action=create">
				<ProfileCard
					name="Add Profile"
					avatar=""
					isAdd={true}
				/>
			</a>
		{/if}
	</div>

	<!-- Manage Profiles link -->
	<a
		href="/profiles/manage"
		class="px-6 py-2 border border-text-muted text-text-muted text-sm tracking-widest uppercase hover:text-text hover:border-text transition-colors"
	>
		Manage Profiles
	</a>

	<!-- Logout button -->
	<form method="POST" action="?/logout" use:enhance class="mt-8">
		<button
			type="submit"
			class="text-text-muted text-sm hover:text-text transition-colors underline"
		>
			Sign Out
		</button>
	</form>
</div>
