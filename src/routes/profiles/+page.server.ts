import { redirect, fail } from '@sveltejs/kit';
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
	select: async ({ request, locals, cookies }) => {
		if (!locals.user) {
			throw redirect(303, '/auth/login');
		}

		const data = await request.formData();
		const profileId = data.get('profileId');

		if (!profileId || typeof profileId !== 'string') {
			return fail(400, { error: 'Profile ID is required' });
		}

		// Verify the profile belongs to this user
		try {
			const profile = await locals.pb.collection('profiles').getOne(profileId);
			if (profile.user !== locals.user.id) {
				return fail(403, { error: 'Access denied' });
			}
		} catch {
			return fail(404, { error: 'Profile not found' });
		}

		cookies.set('kflix_profile', profileId, {
			path: '/',
			httpOnly: false,
			secure: false,
			sameSite: 'lax',
			maxAge: 60 * 60 * 24 * 365 // 1 year
		});

		throw redirect(303, '/');
	},

	logout: async ({ locals, cookies }) => {
		locals.pb.authStore.clear();
		cookies.delete('kflix_profile', { path: '/' });
		cookies.set('pb_auth', '', {
			path: '/',
			httpOnly: false,
			secure: false,
			sameSite: 'lax',
			maxAge: 0
		});
		throw redirect(303, '/auth/login');
	}
};
