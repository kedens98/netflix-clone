import type { SearchHistoryItem } from '$lib/types';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, cookies }) => {
	const pb = locals.pb;
	const profileId = cookies.get('kflix_profile');

	let searchHistory: SearchHistoryItem[] = [];

	if (profileId) {
		try {
			const result = await pb.collection('search_history').getList<SearchHistoryItem>(1, 10, {
				filter: `profile = "${profileId}"`,
				sort: '-searched_at'
			});
			searchHistory = result.items;
		} catch (err) {
			console.error('Failed to fetch search history:', err);
		}
	}

	return { searchHistory };
};
