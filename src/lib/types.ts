/**
 * Shared TypeScript types for Kflix
 */

export interface Title {
	id: string;
	name: string;
	type: 'movie' | 'series';
	description: string;
	release_year: number;
	maturity_rating: string;
	duration: number;
	poster_url: string;
	backdrop_url: string;
	featured: boolean;
	trending_score: number;
}

export interface Genre {
	id: string;
	name: string;
	slug: string;
}

export interface CategoryRowData {
	genre: Genre;
	titles: Title[];
}

export interface CastMember {
	id: string;
	name: string;
	photo_url: string;
	role: 'actor' | 'director' | 'writer' | 'producer';
	character_name: string;
}

export interface Episode {
	id: string;
	episode_number: number;
	name: string;
	description: string;
	duration: number;
	thumbnail_url: string;
}

export interface Season {
	id: string;
	season_number: number;
	name: string;
	episodes: Episode[];
}

export interface TitleDetail extends Title {
	genres: Genre[];
	cast: CastMember[];
	seasons: Season[];
	similarTitles: Title[];
	trailer_url: string;
}

export interface Profile {
	id: string;
	user: string;
	name: string;
	avatar: string;
	is_kids: boolean;
	maturity_level: 'all' | '7+' | '13+' | '16+' | '18+';
}

export interface WatchlistItem {
	id: string;
	profile: string;
	title: string;
	added_at: string;
}

export interface WatchHistoryItem {
	id: string;
	profile: string;
	title: string;
	episode?: string;
	progress_percent: number;
	last_watched_at: string;
}

export interface Rating {
	id: string;
	profile: string;
	title: string;
	value: 'up' | 'down';
}

export interface ContinueWatchingItem extends WatchHistoryItem {
	titleData: Title;
}

export interface SearchHistoryItem {
	id: string;
	profile: string;
	query: string;
	searched_at: string;
}

export interface Notification {
	id: string;
	profile: string;
	title?: string;
	type: string; // 'new_episode', 'recommendation', 'trending', 'system'
	read: boolean;
	message: string;
	created: string;
	expand?: { title?: Title };
}
