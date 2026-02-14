import type { Title, Episode } from '$lib/types';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, url, locals, cookies }) => {
	locals.pb.autoCancellation(false);

	try {
		const title = await locals.pb.collection('titles').getOne<Title>(params.id);

		const profileId = cookies.get('kflix_profile');

		let currentEpisode: Episode | null = null;
		let nextEpisode: { episode: Episode; seasonNumber: number } | null = null;
		let currentSeason: { id: string; season_number: number; name: string } | null = null;
		let totalEpisodes = 0;

		if (title.type === 'series') {
			// Fetch all seasons sorted by season_number
			const seasonRecords = await locals.pb.collection('seasons').getFullList({
				filter: `title = "${params.id}"`,
				sort: 'season_number'
			});

			// Fetch episodes for each season
			const seasonsWithEpisodes: {
				id: string;
				season_number: number;
				name: string;
				episodes: Episode[];
			}[] = await Promise.all(
				seasonRecords.map(async (s: any) => {
					const episodeRecords = await locals.pb
						.collection('episodes')
						.getFullList<Episode>({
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

			// Count total episodes
			totalEpisodes = seasonsWithEpisodes.reduce((sum, s) => sum + s.episodes.length, 0);

			const episodeParam = url.searchParams.get('episode');

			if (episodeParam) {
				// Find the requested episode across all seasons
				for (const season of seasonsWithEpisodes) {
					const found = season.episodes.find((e) => e.id === episodeParam);
					if (found) {
						currentEpisode = found;
						currentSeason = {
							id: season.id,
							season_number: season.season_number,
							name: season.name
						};
						break;
					}
				}
			}

			// If no episode param or requested episode not found, use first episode
			if (!currentEpisode && seasonsWithEpisodes.length > 0) {
				const firstSeason = seasonsWithEpisodes[0];
				if (firstSeason.episodes.length > 0) {
					currentEpisode = firstSeason.episodes[0];
					currentSeason = {
						id: firstSeason.id,
						season_number: firstSeason.season_number,
						name: firstSeason.name
					};
				}
			}

			// Find next episode
			if (currentEpisode && currentSeason) {
				const currentSeasonData = seasonsWithEpisodes.find(
					(s) => s.id === currentSeason!.id
				);
				if (currentSeasonData) {
					const currentIndex = currentSeasonData.episodes.findIndex(
						(e) => e.id === currentEpisode!.id
					);

					if (currentIndex < currentSeasonData.episodes.length - 1) {
						// Next episode in same season
						nextEpisode = {
							episode: currentSeasonData.episodes[currentIndex + 1],
							seasonNumber: currentSeasonData.season_number
						};
					} else {
						// First episode of next season
						const currentSeasonIndex = seasonsWithEpisodes.findIndex(
							(s) => s.id === currentSeason!.id
						);
						if (currentSeasonIndex < seasonsWithEpisodes.length - 1) {
							const nextSeasonData = seasonsWithEpisodes[currentSeasonIndex + 1];
							if (nextSeasonData.episodes.length > 0) {
								nextEpisode = {
									episode: nextSeasonData.episodes[0],
									seasonNumber: nextSeasonData.season_number
								};
							}
						}
					}
				}
			}
		}

		// Load watch progress
		let progressPercent = 0;

		if (profileId && locals.user) {
			try {
				// For series, look up by profile + title + episode; for movies, just profile + title
				let filter = `profile = "${profileId}" && title = "${params.id}"`;
				if (title.type === 'series' && currentEpisode) {
					filter += ` && episode = "${currentEpisode.id}"`;
				}

				const history = await locals.pb
					.collection('watch_history')
					.getFirstListItem(filter, { sort: '-last_watched_at' });
				progressPercent = history.progress_percent ?? 0;
			} catch {
				// No watch history yet
			}
		}

		return {
			title,
			progressPercent,
			currentEpisode,
			nextEpisode,
			currentSeason,
			totalEpisodes
		};
	} catch (error) {
		console.error('Failed to load watch page:', error);
		return {
			title: null,
			progressPercent: 0,
			currentEpisode: null,
			nextEpisode: null,
			currentSeason: null,
			totalEpisodes: 0
		};
	}
};
