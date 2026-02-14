import type { Title, Genre, CategoryRowData } from '$lib/types';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, cookies }) => {
	const pb = locals.pb;
	pb.autoCancellation(false);

	try {
		// Fetch featured titles for hero banner
		const featuredTitles = await pb.collection('titles').getFullList<Title>({
			filter: 'featured = true',
			sort: '-trending_score'
		});

		// Fetch top 10 trending titles
		const top10Result = await pb.collection('titles').getList<Title>(1, 10, {
			sort: '-trending_score'
		});
		const top10Titles = top10Result.items;

		// Fetch all genres
		const genres = await pb.collection('genres').getFullList<Genre>({
			sort: 'name'
		});

		// Fetch category rows: titles grouped by genre
		const categoryRows: CategoryRowData[] = await Promise.all(
			genres.map(async (genre) => {
				// Get title IDs for this genre via junction table
				const junctions = await pb.collection('title_genres').getFullList({
					filter: `genre = "${genre.id}"`,
					expand: 'title'
				});

				// Extract expanded titles from junction records
				const titles = junctions
					.map((junction: any) => junction.expand?.title)
					.filter((title): title is Title => title !== undefined);

				return {
					genre,
					titles
				};
			})
		);

		// Fetch My List and Continue Watching for the active profile
		let myList: Title[] = [];
		let continueWatching: { title: Title; progress_percent: number }[] = [];

		const profileId = cookies.get('kflix_profile');
		if (profileId) {
			try {
				// My List: watchlist items for this profile, expanded with title data
				const watchlistItems = await pb.collection('watchlist').getFullList({
					filter: `profile = "${profileId}"`,
					expand: 'title',
					sort: '-added_at'
				});
				myList = watchlistItems
					.map((item: any) => item.expand?.title)
					.filter((t): t is Title => t !== undefined);

				// Continue Watching: in-progress watch history
				const historyItems = await pb.collection('watch_history').getFullList({
					filter: `profile = "${profileId}" && progress_percent > 0 && progress_percent < 100`,
					expand: 'title',
					sort: '-last_watched_at'
				});
				continueWatching = historyItems
					.map((item: any) => {
						const title = item.expand?.title;
						if (!title) return undefined;
						return { title, progress_percent: item.progress_percent };
					})
					.filter((item): item is { title: Title; progress_percent: number } => item !== undefined);
			} catch (err) {
				console.error('Failed to fetch user-specific data:', err);
			}
		}

		return {
			featuredTitles,
			top10Titles,
			categoryRows,
			myList,
			continueWatching
		};
	} catch (error) {
		console.error('Failed to fetch data from PocketBase:', error);
		return {
			featuredTitles: [],
			top10Titles: [],
			categoryRows: [],
			myList: [],
			continueWatching: []
		};
	}
};
