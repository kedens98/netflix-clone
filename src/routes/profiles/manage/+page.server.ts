import { redirect, fail } from '@sveltejs/kit';
import { DEFAULT_AVATAR } from '$lib/auth';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ locals, parent }) => {
	if (!locals.user) {
		throw redirect(303, '/auth/login');
	}

	// Use profiles already fetched by the root layout to avoid duplicate queries
	const parentData = await parent();
	return { profiles: parentData.profiles ?? [] };
};

export const actions: Actions = {
	create: async ({ request, locals }) => {
		if (!locals.user) {
			throw redirect(303, '/auth/login');
		}

		// Check max 5 profiles
		const existing = await locals.pb.collection('profiles').getFullList({
			filter: `user = "${locals.user.id}"`
		});
		if (existing.length >= 5) {
			return fail(400, { error: 'Maximum of 5 profiles allowed' });
		}

		const data = await request.formData();
		const name = data.get('name');
		const avatar = data.get('avatar') || DEFAULT_AVATAR;
		const is_kids = data.get('is_kids') === 'on';
		const maturity_level = data.get('maturity_level') || (is_kids ? '7+' : 'all');

		if (!name || typeof name !== 'string' || name.trim().length === 0) {
			return fail(400, { error: 'Name is required' });
		}

		try {
			await locals.pb.collection('profiles').create({
				user: locals.user.id,
				name: name.trim(),
				avatar,
				is_kids,
				maturity_level
			});
		} catch (err) {
			return fail(500, { error: 'Failed to create profile' });
		}

		return { success: true };
	},

	update: async ({ request, locals }) => {
		if (!locals.user) {
			throw redirect(303, '/auth/login');
		}

		const data = await request.formData();
		const profileId = data.get('profileId');
		const name = data.get('name');
		const avatar = data.get('avatar');
		const is_kids = data.get('is_kids') === 'on';
		const maturity_level = data.get('maturity_level') || (is_kids ? '7+' : 'all');

		if (!profileId || typeof profileId !== 'string') {
			return fail(400, { error: 'Profile ID is required' });
		}
		if (!name || typeof name !== 'string' || name.trim().length === 0) {
			return fail(400, { error: 'Name is required' });
		}

		// Verify ownership
		try {
			const profile = await locals.pb.collection('profiles').getOne(profileId);
			if (profile.user !== locals.user.id) {
				return fail(403, { error: 'Access denied' });
			}
		} catch {
			return fail(404, { error: 'Profile not found' });
		}

		try {
			await locals.pb.collection('profiles').update(profileId, {
				name: name.trim(),
				avatar,
				is_kids,
				maturity_level
			});
		} catch (err) {
			return fail(500, { error: 'Failed to update profile' });
		}

		return { success: true };
	},

	delete: async ({ request, locals, cookies }) => {
		if (!locals.user) {
			throw redirect(303, '/auth/login');
		}

		const data = await request.formData();
		const profileId = data.get('profileId');

		if (!profileId || typeof profileId !== 'string') {
			return fail(400, { error: 'Profile ID is required' });
		}

		// Check that this isn't the last profile
		const existing = await locals.pb.collection('profiles').getFullList({
			filter: `user = "${locals.user.id}"`
		});
		if (existing.length <= 1) {
			return fail(400, { error: 'Cannot delete your last profile' });
		}

		// Verify ownership
		const profile = existing.find((p) => p.id === profileId);
		if (!profile) {
			return fail(404, { error: 'Profile not found' });
		}

		try {
			await locals.pb.collection('profiles').delete(profileId);

			// If the deleted profile was the active one, clear the cookie
			const activeProfile = cookies.get('kflix_profile');
			if (activeProfile === profileId) {
				cookies.delete('kflix_profile', { path: '/' });
			}
		} catch (err) {
			return fail(500, { error: 'Failed to delete profile' });
		}

		return { success: true };
	}
};
