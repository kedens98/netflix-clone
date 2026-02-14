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

export const GET: RequestHandler = async ({ locals, cookies, url }) => {
	locals.pb.autoCancellation(false);

	const result = await getVerifiedProfile(locals, cookies);
	if (result instanceof Response) return result;

	const { profileId } = result;

	const titleId = url.searchParams.get('titleId');
	if (!titleId) {
		return json({ error: 'titleId query param is required' }, { status: 400 });
	}

	try {
		const items = await locals.pb.collection('ratings').getFullList({
			filter: `profile = "${profileId}" && title = "${titleId}"`
		});

		if (items.length === 0) {
			return json({ rating: null });
		}

		return json({
			rating: {
				id: items[0].id,
				value: items[0].value
			}
		});
	} catch (err) {
		console.error('Failed to fetch rating:', err);
		return json({ error: 'Failed to fetch rating' }, { status: 500 });
	}
};

export const POST: RequestHandler = async ({ locals, cookies, request }) => {
	locals.pb.autoCancellation(false);

	const result = await getVerifiedProfile(locals, cookies);
	if (result instanceof Response) return result;

	const { profileId } = result;

	const body = await request.json();
	const { titleId, value } = body;

	if (!titleId || !value) {
		return json({ error: 'titleId and value are required' }, { status: 400 });
	}

	if (value !== 'up' && value !== 'down') {
		return json({ error: 'value must be "up" or "down"' }, { status: 400 });
	}

	try {
		// Check if rating already exists
		const existing = await locals.pb.collection('ratings').getFullList({
			filter: `profile = "${profileId}" && title = "${titleId}"`
		});

		let rating;
		if (existing.length > 0) {
			// Update existing rating
			rating = await locals.pb.collection('ratings').update(existing[0].id, { value });
		} else {
			// Create new rating
			rating = await locals.pb.collection('ratings').create({
				profile: profileId,
				title: titleId,
				value
			});
		}

		return json({ success: true, rating });
	} catch (err) {
		console.error('Failed to save rating:', err);
		return json({ error: 'Failed to save rating' }, { status: 500 });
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
		const items = await locals.pb.collection('ratings').getFullList({
			filter: `profile = "${profileId}" && title = "${titleId}"`
		});

		if (items.length === 0) {
			return json({ error: 'No rating found' }, { status: 404 });
		}

		await locals.pb.collection('ratings').delete(items[0].id);

		return json({ success: true });
	} catch (err) {
		console.error('Failed to delete rating:', err);
		return json({ error: 'Failed to delete rating' }, { status: 500 });
	}
};
