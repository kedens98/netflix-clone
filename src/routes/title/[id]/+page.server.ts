import type { Title, Genre, CastMember, Episode, Season, TitleDetail } from '$lib/types';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals, cookies }) => {
	const pb = locals.pb;
	pb.autoCancellation(false);

	try {
		// Fetch the title by ID
		const title = await pb.collection('titles').getOne<Title & { trailer_url: string }>(params.id);

		// Fetch genres via junction table
		const genreJunctions = await pb.collection('title_genres').getFullList({
			filter: `title = "${params.id}"`,
			expand: 'genre'
		});
		const genres: Genre[] = genreJunctions
			.map((j: any) => j.expand?.genre)
			.filter((g): g is Genre => g !== undefined);

		// Fetch cast via junction table
		const castJunctions = await pb.collection('title_cast').getFullList({
			filter: `title = "${params.id}"`,
			expand: 'person'
		});
		const cast: CastMember[] = castJunctions
			.map((j: any) => {
				const person = j.expand?.person;
				if (!person) return undefined;
				return {
					id: person.id,
					name: person.name,
					photo_url: person.photo_url,
					role: j.role,
					character_name: j.character_name || ''
				};
			})
			.filter((c): c is CastMember => c !== undefined);

		// Fetch seasons and episodes for series
		let seasons: Season[] = [];
		if (title.type === 'series') {
			const seasonRecords = await pb.collection('seasons').getFullList({
				filter: `title = "${params.id}"`,
				sort: 'season_number'
			});

			seasons = await Promise.all(
				seasonRecords.map(async (s: any) => {
					const episodeRecords = await pb.collection('episodes').getFullList<Episode>({
						filter: `season = "${s.id}"`,
						sort: 'episode_number'
					});

					return {
						id: s.id,
						season_number: s.season_number,
						name: s.name,
						episodes: episodeRecords.map((e: any) => ({
							id: e.id,
							episode_number: e.episode_number,
							name: e.name,
							description: e.description,
							duration: e.duration,
							thumbnail_url: e.thumbnail_url
						}))
					};
				})
			);
		}

		// Fetch similar titles scored by genre overlap, type, maturity, trending, and user preferences
		let similarTitles: Title[] = [];
		if (genres.length > 0) {
			const genreIds = genres.map((g) => g.id);

			// Fetch all title_genres junctions for these genres, expanded with title data
			const similarJunctions = await pb.collection('title_genres').getFullList({
				filter: genreIds.map((id) => `genre = "${id}"`).join(' || '),
				expand: 'title'
			});

			// Collect unique candidate titles and count shared genres
			const candidates = new Map<string, { title: Title; sharedGenres: number }>();
			for (const j of similarJunctions) {
				const t = (j as any).expand?.title as Title | undefined;
				if (!t || t.id === params.id) continue;

				const existing = candidates.get(t.id);
				if (existing) {
					existing.sharedGenres++;
				} else {
					candidates.set(t.id, { title: t, sharedGenres: 1 });
				}
			}

			// Find max trending_score for normalization
			let maxTrending = 0;
			for (const { title: t } of candidates.values()) {
				if (t.trending_score > maxTrending) maxTrending = t.trending_score;
			}

			// Gather user preference data if a profile is active
			const profileId = cookies.get('kflix_profile');
			let preferredGenreIds = new Set<string>();
			let fullyWatchedTitleIds = new Set<string>();

			if (profileId) {
				try {
					// Genres from titles the user rated positively
					const positiveRatings = await pb.collection('ratings').getFullList({
						filter: `profile = "${profileId}" && value = "up"`
					});
					if (positiveRatings.length > 0) {
						const ratedTitleIds = positiveRatings.map((r: any) => r.title);
						const ratedGenreJunctions = await pb.collection('title_genres').getFullList({
							filter: ratedTitleIds.map((id: string) => `title = "${id}"`).join(' || ')
						});
						for (const gj of ratedGenreJunctions) {
							preferredGenreIds.add((gj as any).genre);
						}
					}

					// Titles the user has fully watched
					const watchHistory = await pb.collection('watch_history').getFullList({
						filter: `profile = "${profileId}" && progress_percent >= 95`
					});
					for (const wh of watchHistory) {
						fullyWatchedTitleIds.add((wh as any).title);
					}
				} catch {
					// Non-critical -- proceed without user preference data
				}
			}

			// Score each candidate
			const scored: { title: Title; score: number }[] = [];
			for (const [, { title: t, sharedGenres }] of candidates) {
				let score = sharedGenres; // Primary: shared genre count

				// Boost for same type (movie/series)
				if (t.type === title.type) score += 0.5;

				// Boost for similar maturity rating
				if (t.maturity_rating === title.maturity_rating) score += 0.5;

				// Trending tiebreaker (normalized 0-1)
				if (maxTrending > 0) {
					score += (t.trending_score / maxTrending) * 0.3;
				}

				// User preference boost: title is in a genre the user likes
				if (preferredGenreIds.size > 0) {
					// Check if this candidate has any preferred genres (we already have junction data)
					const candidateGenreJunctions = similarJunctions.filter(
						(j: any) => (j as any).expand?.title?.id === t.id
					);
					for (const gj of candidateGenreJunctions) {
						if (preferredGenreIds.has((gj as any).genre)) {
							score += 0.3;
							break; // One boost per title
						}
					}
				}

				// Penalize fully watched titles
				if (fullyWatchedTitleIds.has(t.id)) {
					score -= 1.0;
				}

				scored.push({ title: t, score });
			}

			// Sort by score descending, take top 12
			scored.sort((a, b) => b.score - a.score);
			similarTitles = scored.slice(0, 12).map((s) => s.title);
		}

		const titleDetail: TitleDetail = {
			...title,
			trailer_url: title.trailer_url || '',
			genres,
			cast,
			seasons,
			similarTitles
		};

		// Fetch watchlist and rating state for the active profile
		let isInWatchlist = false;
		let userRating: 'up' | 'down' | null = null;

		const profileId = cookies.get('kflix_profile');
		if (profileId) {
			try {
				const watchlistItems = await pb.collection('watchlist').getFullList({
					filter: `profile = "${profileId}" && title = "${params.id}"`
				});
				isInWatchlist = watchlistItems.length > 0;

				const ratingItems = await pb.collection('ratings').getFullList({
					filter: `profile = "${profileId}" && title = "${params.id}"`
				});
				userRating = ratingItems.length > 0 ? (ratingItems[0].value as 'up' | 'down') : null;
			} catch (err) {
				console.error('Failed to fetch user state for title:', err);
			}
		}

		return { title: titleDetail, isInWatchlist, userRating };
	} catch (error) {
		console.error('Failed to fetch title detail:', error);
		return { title: null, isInWatchlist: false, userRating: null };
	}
};
