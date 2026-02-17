<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData } from './$types';

	let { form }: { form: ActionData } = $props();
	let loading = $state(false);
</script>

<svelte:head>
	<title>Sign Up - KFLIX</title>
</svelte:head>

<div class="min-h-screen flex items-center justify-center bg-bg px-4">
	<div class="w-full max-w-md bg-black/75 rounded p-8 sm:p-12 md:p-16">
		<a href="/" class="block text-center mb-8">
			<span class="text-primary text-4xl font-bold tracking-wider">KFLIX</span>
		</a>

		<h1 class="text-3xl font-bold text-text mb-7">Sign Up</h1>

		{#if form?.error}
			<div class="bg-[#e87c03]/15 border border-[#e87c03] rounded px-4 py-3 mb-4 text-[#e87c03] text-sm">
				{form.error}
			</div>
		{/if}

		<form
			method="POST"
			use:enhance={() => {
				loading = true;
				return async ({ update }) => {
					loading = false;
					await update();
				};
			}}
			class="space-y-4"
		>
			<div>
				<input
					type="email"
					name="email"
					placeholder="Email address"
					required
					value={form?.email ?? ''}
					class="w-full bg-[#333] border border-[#333] rounded px-4 py-3.5 text-text placeholder:text-text-muted focus:outline-none focus:border-primary transition-colors"
				/>
			</div>

			<div>
				<input
					type="password"
					name="password"
					placeholder="Password"
					required
					minlength="8"
					class="w-full bg-[#333] border border-[#333] rounded px-4 py-3.5 text-text placeholder:text-text-muted focus:outline-none focus:border-primary transition-colors"
				/>
			</div>

			<div>
				<input
					type="password"
					name="passwordConfirm"
					placeholder="Confirm password"
					required
					minlength="8"
					class="w-full bg-[#333] border border-[#333] rounded px-4 py-3.5 text-text placeholder:text-text-muted focus:outline-none focus:border-primary transition-colors"
				/>
			</div>

			<button
				type="submit"
				disabled={loading}
				class="w-full bg-primary hover:bg-primary-hover text-white font-semibold py-3 rounded mt-6 transition-colors disabled:opacity-50"
			>
				{#if loading}
					Creating Account...
				{:else}
					Sign Up
				{/if}
			</button>
		</form>

		<p class="text-text-muted mt-4 text-base">
			Already have an account?
			<a href="/auth/login" class="text-text hover:underline">Sign in</a>.
		</p>
	</div>
</div>
