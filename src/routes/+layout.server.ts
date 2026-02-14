import type { LayoutServerLoad } from './$types';
import type { Profile } from '$lib/types';

export const load: LayoutServerLoad = async ({ locals, cookies }) => {
	if (!locals.user) {
		return { user: null, profiles: [], activeProfile: null };
	}

	locals.pb.autoCancellation(false);

	let profiles: Profile[] = [];
	try {
		const records = await locals.pb.collection('profiles').getFullList({
			filter: `user = "${locals.user.id}"`
		});
		profiles = records.map((r) => ({
			id: r.id,
			user: r.user,
			name: r.name,
			avatar: r.avatar,
			is_kids: r.is_kids,
			maturity_level: r.maturity_level
		})) as Profile[];
	} catch (_) {
		profiles = [];
	}

	const activeProfileId = cookies.get('kflix_profile');
	const activeProfile = profiles.find((p) => p.id === activeProfileId) ?? null;

	return {
		user: {
			id: locals.user.id,
			email: locals.user.email,
			name: locals.user.name
		},
		profiles,
		activeProfile
	};
};
