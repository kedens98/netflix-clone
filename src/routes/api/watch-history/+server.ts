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
		const items = await locals.pb.collection('watch_history').getFullList({
			filter: `profile = "${profileId}" && progress_percent > 0 && progress_percent < 100`,
			expand: 'title',
			sort: '-last_watched_at'
		});

		return json({
			items: items.map((item: any) => ({
				id: item.id,
				title: item.expand?.title ?? null,
				progress_percent: item.progress_percent,
				last_watched_at: item.last_watched_at
			}))
		});
	} catch (err) {
		console.error('Failed to fetch watch history:', err);
		return json({ error: 'Failed to fetch watch history' }, { status: 500 });
	}
};

export const POST: RequestHandler = async ({ locals, cookies, request }) => {
	locals.pb.autoCancellation(false);

	const result = await getVerifiedProfile(locals, cookies);
	if (result instanceof Response) return result;

	const { profileId } = result;

	const body = await request.json();
	const { titleId, episodeId, progressPercent } = body;

	if (!titleId || progressPercent === undefined) {
		return json({ error: 'titleId and progressPercent are required' }, { status: 400 });
	}

	try {
		// Check if record exists for this profile + title
		const existing = await locals.pb.collection('watch_history').getFullList({
			filter: `profile = "${profileId}" && title = "${titleId}"`
		});

		let record;
		const data: Record<string, any> = {
			progress_percent: progressPercent,
			last_watched_at: new Date().toISOString()
		};

		if (episodeId) {
			data.episode = episodeId;
		}

		if (existing.length > 0) {
			record = await locals.pb.collection('watch_history').update(existing[0].id, data);
		} else {
			record = await locals.pb.collection('watch_history').create({
				profile: profileId,
				title: titleId,
				...data
			});
		}

		return json({ success: true });
	} catch (err) {
		console.error('Failed to update watch history:', err);
		return json({ error: 'Failed to update watch history' }, { status: 500 });
	}
};
