import type { Title } from '$lib/types';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals, cookies, url }) => {
	const pb = locals.pb;
	pb.autoCancellation(false);

	const slug = params.id;
	const yearFilter = url.searchParams.get('year');
	const ratingFilter = url.searchParams.get('rating');
	const sortParam = url.searchParams.get('sort') || 'name';

	// Determine sort string for PocketBase
	let sortStr = 'name';
	if (sortParam === 'year') sortStr = '-release_year';
	else if (sortParam === 'trending') sortStr = '-trending_score';

	try {
		let titles: Title[] = [];
		let genreName = '';

		// Handle special slugs
		if (slug === 'tv') {
			genreName = 'TV Shows';
			titles = await fetchTitlesByType(pb, 'series', yearFilter, ratingFilter, sortStr);
		} else if (slug === 'movies') {
			genreName = 'Movies';
			titles = await fetchTitlesByType(pb, 'movie', yearFilter, ratingFilter, sortStr);
		} else if (slug === 'new') {
			genreName = 'New Releases';
			titles = await fetchTitles(pb, null, yearFilter, ratingFilter, '-release_year');
		} else if (slug === 'my-list') {
			genreName = 'My List';
			const profileId = cookies.get('kflix_profile');
			if (profileId) {
				titles = await fetchMyList(pb, profileId, yearFilter, ratingFilter, sortStr);
			}
		} else {
			// Genre ID — fetch genre name and titles via junction
			try {
				const genre = await pb.collection('genres').getOne(slug);
				genreName = genre.name;
			} catch {
				genreName = 'Browse';
			}
			titles = await fetchTitlesByGenre(pb, slug, yearFilter, ratingFilter, sortStr);
		}

		// Extract available filter options from the full result set
		const years = [...new Set(titles.map((t) => t.release_year))].sort((a, b) => b - a);
		const ratings = [...new Set(titles.map((t) => t.maturity_rating))].sort();

		return {
			titles,
			genreName,
			filters: { years, ratings }
		};
	} catch (error) {
		console.error('Failed to load genre browse:', error);
		return {
			titles: [],
			genreName: 'Browse',
			filters: { years: [], ratings: [] }
		};
	}
};

async function buildFilter(baseFilter: string | null, yearFilter: string | null, ratingFilter: string | null): Promise<string> {
	const parts: string[] = [];
	if (baseFilter) parts.push(baseFilter);
	if (yearFilter) parts.push(`release_year = ${yearFilter}`);
	if (ratingFilter) parts.push(`maturity_rating = "${ratingFilter}"`);
	return parts.join(' && ') || '';
}

async function fetchTitlesByType(pb: any, type: string, yearFilter: string | null, ratingFilter: string | null, sort: string): Promise<Title[]> {
	const filter = await buildFilter(`type = "${type}"`, yearFilter, ratingFilter);
	return pb.collection('titles').getFullList({ filter, sort }) as Promise<Title[]>;
}

async function fetchTitles(pb: any, baseFilter: string | null, yearFilter: string | null, ratingFilter: string | null, sort: string): Promise<Title[]> {
	const filter = await buildFilter(baseFilter, yearFilter, ratingFilter);
	return pb.collection('titles').getFullList({ filter: filter || undefined, sort }) as Promise<Title[]>;
}

async function fetchMyList(pb: any, profileId: string, yearFilter: string | null, ratingFilter: string | null, sort: string): Promise<Title[]> {
	const watchlistItems = await pb.collection('watchlist').getFullList({
		filter: `profile = "${profileId}"`,
		expand: 'title',
		sort: '-added_at'
	});

	let titles = watchlistItems
		.map((item: any) => item.expand?.title)
		.filter((t: any): t is Title => t !== undefined);

	// Apply client-side filters since we fetched via junction
	if (yearFilter) {
		const year = parseInt(yearFilter, 10);
		titles = titles.filter((t: Title) => t.release_year === year);
	}
	if (ratingFilter) {
		titles = titles.filter((t: Title) => t.maturity_rating === ratingFilter);
	}

	// Apply client-side sort
	if (sort === '-release_year') {
		titles.sort((a: Title, b: Title) => b.release_year - a.release_year);
	} else if (sort === '-trending_score') {
		titles.sort((a: Title, b: Title) => b.trending_score - a.trending_score);
	} else {
		titles.sort((a: Title, b: Title) => a.name.localeCompare(b.name));
	}

	return titles;
}

async function fetchTitlesByGenre(pb: any, genreId: string, yearFilter: string | null, ratingFilter: string | null, sort: string): Promise<Title[]> {
	const junctions = await pb.collection('title_genres').getFullList({
		filter: `genre = "${genreId}"`,
		expand: 'title'
	});

	let titles = junctions
		.map((j: any) => j.expand?.title)
		.filter((t: any): t is Title => t !== undefined);

	// Apply client-side filters since we fetched via junction
	if (yearFilter) {
		const year = parseInt(yearFilter, 10);
		titles = titles.filter((t: Title) => t.release_year === year);
	}
	if (ratingFilter) {
		titles = titles.filter((t: Title) => t.maturity_rating === ratingFilter);
	}

	// Apply client-side sort
	if (sort === '-release_year') {
		titles.sort((a: Title, b: Title) => b.release_year - a.release_year);
	} else if (sort === '-trending_score') {
		titles.sort((a: Title, b: Title) => b.trending_score - a.trending_score);
	} else {
		titles.sort((a: Title, b: Title) => a.name.localeCompare(b.name));
	}

	return titles;
}
