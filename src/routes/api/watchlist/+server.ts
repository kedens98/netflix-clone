import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

async function getVerifiedProfile(locals: App.Locals, cookies: any): Promise<{ profileId: string } | Response> {
	if (!locals.user) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}

	const profileId = cookies.get('kflix_profile');
	if (!profileId) {
		return json({ error: 'No active profile' }, { status: 400 });
	}

	try {
		const profile = await locals.pb.collection('profiles').getOne(profileId);
		if (profile.user !== locals.user.id) {
			return json({ error: 'Profile does not belong to user' }, { status: 403 });
		}
	} catch {
		return json({ error: 'Profile not found' }, { status: 404 });
	}

	return { profileId };
}

export const GET: RequestHandler = async ({ locals, cookies }) => {
	locals.pb.autoCancellation(false);

	const result = await getVerifiedProfile(locals, cookies);
	if (result instanceof Response) return result;

	const { profileId } = result;

	try {
		const items = await locals.pb.collection('watchlist').getFullList({
			filter: `profile = "${profileId}"`,
			expand: 'title',
			sort: '-added_at'
		});

		return json({
			items: items.map((item: any) => ({
				id: item.id,
				profile: item.profile,
				title: item.expand?.title ?? null,
				added_at: item.added_at
			}))
		});
	} catch (err) {
		console.error('Failed to fetch watchlist:', err);
		return json({ error: 'Failed to fetch watchlist' }, { status: 500 });
	}
};

export const POST: RequestHandler = async ({ locals, cookies, request }) => {
	locals.pb.autoCancellation(false);

	const result = await getVerifiedProfile(locals, cookies);
	if (result instanceof Response) return result;

	const { profileId } = result;

	const body = await request.json();
	const { titleId } = body;

	if (!titleId) {
		return json({ error: 'titleId is required' }, { status: 400 });
	}

	try {
		// Check for duplicates
		const existing = await locals.pb.collection('watchlist').getFullList({
			filter: `profile = "${profileId}" && title = "${titleId}"`
		});

		if (existing.length > 0) {
			return json({ error: 'Title already in watchlist' }, { status: 409 });
		}

		const item = await locals.pb.collection('watchlist').create({
			profile: profileId,
			title: titleId,
			added_at: new Date().toISOString()
		});

		return json({ success: true, item });
	} catch (err) {
		console.error('Failed to add to watchlist:', err);
		return json({ error: 'Failed to add to watchlist' }, { status: 500 });
	}
};

export const DELETE: RequestHandler = async ({ locals, cookies, request }) => {
	locals.pb.autoCancellation(false);

	const result = await getVerifiedProfile(locals, cookies);
	if (result instanceof Response) return result;

	const { profileId } = result;

	const body = await request.json();
	const { titleId } = body;

	if (!titleId) {
		return json({ error: 'titleId is required' }, { status: 400 });
	}

	try {
		const items = await locals.pb.collection('watchlist').getFullList({
			filter: `profile = "${profileId}" && title = "${titleId}"`
		});

		if (items.length === 0) {
			return json({ error: 'Not in watchlist' }, { status: 404 });
		}

		await locals.pb.collection('watchlist').delete(items[0].id);

		return json({ success: true });
	} catch (err) {
		console.error('Failed to remove from watchlist:', err);
		return json({ error: 'Failed to remove from watchlist' }, { status: 500 });
	}
};
