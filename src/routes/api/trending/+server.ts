import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import PocketBase from 'pocketbase';
import { PUBLIC_POCKETBASE_URL } from '$env/static/public';

export const POST: RequestHandler = async ({ locals }) => {
	locals.pb.autoCancellation(false);

	if (!locals.user) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}

	try {
		// Use a superuser PB instance for updating titles (updateRule is superusers-only)
		const adminPb = new PocketBase(PUBLIC_POCKETBASE_URL);
		await adminPb.collection('_superusers').authWithPassword('admin@kflix.dev', 'admin12345');
		adminPb.autoCancellation(false);

		// Fetch all titles (user pb is fine for reading — titles have public viewRule)
		const titles = await locals.pb.collection('titles').getFullList();

		const now = Date.now();
		const DAY_MS = 24 * 60 * 60 * 1000;
		let updated = 0;

		for (const title of titles) {
			// Get all watch_history records for this title
			const watchRecords = await locals.pb.collection('watch_history').getFullList({
				filter: `title = "${title.id}"`
			});

			const viewCount = watchRecords.length;

			// Determine recency multiplier from the most recent watch
			let recencyMultiplier = 0.2; // default: older
			if (viewCount > 0) {
				const mostRecent = watchRecords.reduce((latest: any, r: any) => {
					const t = new Date(r.last_watched_at).getTime();
					return t > latest ? t : latest;
				}, 0);

				const daysSinceWatch = (now - mostRecent) / DAY_MS;

				if (daysSinceWatch < 1) {
					recencyMultiplier = 1.0;
				} else if (daysSinceWatch <= 7) {
					recencyMultiplier = 0.8;
				} else if (daysSinceWatch <= 30) {
					recencyMultiplier = 0.5;
				} else {
					recencyMultiplier = 0.2;
				}
			}

			// Calculate score
			let score = viewCount * recencyMultiplier;
			score += (title.trending_score || 0) * 0.1;

			// Round to 2 decimal places for cleanliness
			score = Math.round(score * 100) / 100;

			await adminPb.collection('titles').update(title.id, { trending_score: score });
			updated++;
		}

		return json({ success: true, updated });
	} catch (err) {
		console.error('Failed to recalculate trending scores:', err);
		return json({ error: 'Failed to recalculate trending scores' }, { status: 500 });
	}
};
