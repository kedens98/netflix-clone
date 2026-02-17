<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/stores';
	import { DEFAULT_AVATAR } from '$lib/auth';
	import ProfileCard from '$lib/components/ProfileCard.svelte';
	import AvatarPicker from '$lib/components/AvatarPicker.svelte';

	let { data, form } = $props();

	// Editing state
	let editingId = $state<string | null>(null);
	let creatingNew = $state(false);

	// Form fields
	let editName = $state('');
	let editAvatar = $state(DEFAULT_AVATAR);
	let editIsKids = $state(false);
	let editMaturityLevel = $state<'all' | '7+' | '13+' | '16+' | '18+'>('all');
	let showAvatarPicker = $state(false);
	let confirmDelete = $state(false);

	// Auto-open create mode if ?action=create
	$effect(() => {
		const action = new URL($page.url).searchParams.get('action');
		if (action === 'create' && !editingId) {
			startCreate();
		}
	});

	// Reset confirm delete when switching profiles
	$effect(() => {
		// Track editingId changes
		editingId;
		confirmDelete = false;
	});

	function startEdit(profile: any) {
		creatingNew = false;
		editingId = profile.id;
		editName = profile.name;
		editAvatar = profile.avatar;
		editIsKids = profile.is_kids;
		editMaturityLevel = profile.maturity_level;
		showAvatarPicker = false;
		confirmDelete = false;
	}

	function startCreate() {
		editingId = null;
		creatingNew = true;
		editName = '';
		editAvatar = DEFAULT_AVATAR;
		editIsKids = false;
		editMaturityLevel = 'all';
		showAvatarPicker = false;
		confirmDelete = false;
	}

	function closeEditor() {
		editingId = null;
		creatingNew = false;
		showAvatarPicker = false;
		confirmDelete = false;
	}

	function handleKidsToggle() {
		editIsKids = !editIsKids;
		if (editIsKids) {
			editMaturityLevel = '7+';
		}
	}

	const MATURITY_OPTIONS: Array<{ value: 'all' | '7+' | '13+' | '16+' | '18+'; label: string }> = [
		{ value: 'all', label: 'All' },
		{ value: '7+', label: '7+' },
		{ value: '13+', label: '13+' },
		{ value: '16+', label: '16+' },
		{ value: '18+', label: '18+' }
	];
</script>

<div class="min-h-screen flex flex-col items-center px-4 py-12">
	<!-- Header -->
	<div class="w-full max-w-4xl flex items-center justify-between mb-10">
		<h1 class="text-3xl md:text-4xl font-medium text-text">Manage Profiles</h1>
		<a
			href="/profiles"
			class="px-6 py-2 bg-text text-bg font-medium text-sm hover:bg-text/90 transition-colors"
		>
			Done
		</a>
	</div>

	<!-- Error display -->
	{#if form?.error}
		<div class="w-full max-w-4xl mb-6 p-3 bg-primary/20 border border-primary text-text text-sm rounded">
			{form.error}
		</div>
	{/if}

	<!-- Profile grid (when not editing) -->
	{#if !editingId && !creatingNew}
		<div class="flex flex-wrap items-center justify-center gap-6">
			{#each data.profiles as profile (profile.id)}
				<ProfileCard
					name={profile.name}
					avatar={profile.avatar}
					editing={true}
					type="button"
					onclick={() => startEdit(profile)}
				/>
			{/each}

			{#if data.profiles.length < 5}
				<ProfileCard
					name="Add Profile"
					avatar=""
					isAdd={true}
					type="button"
					onclick={startCreate}
				/>
			{/if}
		</div>
	{/if}

	<!-- Edit / Create form -->
	{#if editingId || creatingNew}
		<div class="w-full max-w-lg">
			<h2 class="text-2xl font-medium text-text mb-6">
				{creatingNew ? 'Add Profile' : 'Edit Profile'}
			</h2>

			<div class="flex flex-col sm:flex-row gap-6">
				<!-- Avatar -->
				<div class="flex-shrink-0">
					<button
						type="button"
						class="w-20 h-20 sm:w-24 sm:h-24 md:w-[120px] md:h-[120px] rounded overflow-hidden border-2 border-text-muted hover:border-text transition-colors"
						onclick={() => (showAvatarPicker = !showAvatarPicker)}
					>
						<img src={editAvatar} alt="Selected avatar" class="w-full h-full object-cover" />
					</button>
					<p class="text-text-muted text-xs mt-1 text-center">Click to change</p>
				</div>

				<!-- Fields -->
				<div class="flex-1 flex flex-col gap-4">
					<input
						type="text"
						bind:value={editName}
						placeholder="Name"
						class="w-full px-4 py-3 bg-surface border border-text-muted/30 text-text rounded focus:outline-none focus:border-text transition-colors"
						maxlength="30"
					/>

					<!-- Kids toggle -->
					<label class="flex items-center gap-3 cursor-pointer">
						<div
							class="relative w-10 h-6 rounded-full transition-colors {editIsKids ? 'bg-primary' : 'bg-text-muted/40'}"
						>
							<div
								class="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform {editIsKids ? 'translate-x-4' : ''}"
							></div>
							<input
								type="checkbox"
								checked={editIsKids}
								onchange={handleKidsToggle}
								class="sr-only"
							/>
						</div>
						<span class="text-text text-sm">Kid?</span>
					</label>

					<!-- Maturity level -->
					<label class="block">
						<span class="text-text-muted text-xs uppercase tracking-wide block mb-1">
							Maturity Level
						</span>
						<select
							bind:value={editMaturityLevel}
							class="w-full px-4 py-2 bg-surface border border-text-muted/30 text-text rounded focus:outline-none focus:border-text transition-colors"
						>
							{#each MATURITY_OPTIONS as option}
								<option value={option.value}>{option.label}</option>
							{/each}
						</select>
					</label>
				</div>
			</div>

			<!-- Avatar picker (expandable) -->
			{#if showAvatarPicker}
				<div class="mt-6 p-4 bg-surface rounded">
					<h3 class="text-text text-sm font-medium mb-3">Choose Avatar</h3>
					<AvatarPicker
						selected={editAvatar}
						onselect={(url) => {
							editAvatar = url;
							showAvatarPicker = false;
						}}
					/>
				</div>
			{/if}

			<!-- Action buttons -->
			<div class="flex flex-wrap items-center gap-4 mt-8">
				{#if creatingNew}
					<form method="POST" action="?/create" use:enhance={() => {
						return async ({ update }) => {
							await update();
							if (!form?.error) closeEditor();
						};
					}}>
						<input type="hidden" name="name" value={editName} />
						<input type="hidden" name="avatar" value={editAvatar} />
						{#if editIsKids}
							<input type="hidden" name="is_kids" value="on" />
						{/if}
						<input type="hidden" name="maturity_level" value={editMaturityLevel} />
						<button
							type="submit"
							class="px-5 sm:px-8 py-2 bg-text text-bg font-medium text-sm hover:bg-text/90 transition-colors"
						>
							Save
						</button>
					</form>
				{:else}
					<form method="POST" action="?/update" use:enhance={() => {
						return async ({ update }) => {
							await update();
							if (!form?.error) closeEditor();
						};
					}}>
						<input type="hidden" name="profileId" value={editingId} />
						<input type="hidden" name="name" value={editName} />
						<input type="hidden" name="avatar" value={editAvatar} />
						{#if editIsKids}
							<input type="hidden" name="is_kids" value="on" />
						{/if}
						<input type="hidden" name="maturity_level" value={editMaturityLevel} />
						<button
							type="submit"
							class="px-5 sm:px-8 py-2 bg-text text-bg font-medium text-sm hover:bg-text/90 transition-colors"
						>
							Save
						</button>
					</form>
				{/if}

				<button
					type="button"
					class="px-5 sm:px-8 py-2 border border-text-muted text-text-muted text-sm hover:text-text hover:border-text transition-colors"
					onclick={closeEditor}
				>
					Cancel
				</button>

				{#if editingId && data.profiles.length > 1}
					{#if confirmDelete}
						<form method="POST" action="?/delete" use:enhance={() => {
							return async ({ update }) => {
								await update();
								if (!form?.error) closeEditor();
							};
						}}>
							<input type="hidden" name="profileId" value={editingId} />
							<button
								type="submit"
								class="px-5 sm:px-8 py-2 bg-primary text-white text-sm font-medium hover:bg-primary-hover transition-colors"
							>
								Confirm Delete
							</button>
						</form>
					{:else}
						<button
							type="button"
							class="px-5 sm:px-8 py-2 border border-primary text-primary text-sm hover:bg-primary hover:text-white transition-colors"
							onclick={() => (confirmDelete = true)}
						>
							Delete
						</button>
					{/if}
				{/if}
			</div>
		</div>
	{/if}
</div>
