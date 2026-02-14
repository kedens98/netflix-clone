import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import type { Title } from '$lib/types';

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

	const history = url.searchParams.get('history');
	const query = url.searchParams.get('q');

	// GET ?history=true — return search history for active profile
	if (history === 'true') {
		const result = await getVerifiedProfile(locals, cookies);
		if (result instanceof Response) return result;

		const { profileId } = result;

		try {
			const items = await locals.pb.collection('search_history').getList(1, 10, {
				filter: `profile = "${profileId}"`,
				sort: '-searched_at'
			});

			return json({
				items: items.items.map((item: any) => ({
					id: item.id,
					profile: item.profile,
					query: item.query,
					searched_at: item.searched_at
				}))
			});
		} catch (err) {
			console.error('Failed to fetch search history:', err);
			return json({ error: 'Failed to fetch search history' }, { status: 500 });
		}
	}

	// GET ?q=query — search titles and cast/crew
	if (!query || query.trim().length === 0) {
		return json({ movies: [], series: [], people: [] });
	}

	const searchTerm = query.trim();

	try {
		// Search titles by name
		const titles = await locals.pb.collection('titles').getFullList<Title>({
			filter: `name ~ "${searchTerm}"`
		});

		const movies = titles.filter((t) => t.type === 'movie');
		const series = titles.filter((t) => t.type === 'series');

		// Search cast/crew by name
		const castCrew = await locals.pb.collection('cast_crew').getFullList({
			filter: `name ~ "${searchTerm}"`
		});

		const people = castCrew.map((p: any) => ({
			id: p.id,
			name: p.name,
			photo_url: p.photo_url
		}));

		return json({ movies, series, people });
	} catch (err) {
		console.error('Search failed:', err);
		return json({ error: 'Search failed' }, { status: 500 });
	}
};

export const POST: RequestHandler = async ({ locals, cookies, request }) => {
	locals.pb.autoCancellation(false);

	const result = await getVerifiedProfile(locals, cookies);
	if (result instanceof Response) return result;

	const { profileId } = result;

	const body = await request.json();
	const { query } = body;

	if (!query || query.trim().length === 0) {
		return json({ error: 'query is required' }, { status: 400 });
	}

	try {
		const item = await locals.pb.collection('search_history').create({
			profile: profileId,
			query: query.trim(),
			searched_at: new Date().toISOString()
		});

		return json({ success: true, item });
	} catch (err) {
		console.error('Failed to save search history:', err);
		return json({ error: 'Failed to save search history' }, { status: 500 });
	}
};

export const DELETE: RequestHandler = async ({ locals, cookies, request }) => {
	locals.pb.autoCancellation(false);

	const result = await getVerifiedProfile(locals, cookies);
	if (result instanceof Response) return result;

	const { profileId } = result;

	const body = await request.json();
	const { id } = body;

	if (!id) {
		return json({ error: 'id is required' }, { status: 400 });
	}

	try {
		// Verify ownership: the search_history record must belong to this profile
		const record = await locals.pb.collection('search_history').getOne(id);
		if (record.profile !== profileId) {
			return json({ error: 'Record does not belong to this profile' }, { status: 403 });
		}

		await locals.pb.collection('search_history').delete(id);

		return json({ success: true });
	} catch (err) {
		console.error('Failed to delete search history:', err);
		return json({ error: 'Failed to delete search history' }, { status: 500 });
	}
};
