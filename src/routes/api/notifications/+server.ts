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

	const unreadOnly = url.searchParams.get('unread') === 'true';
	const countOnly = url.searchParams.get('count') === 'true';

	try {
		let filter = `profile = "${profileId}"`;
		if (unreadOnly) {
			filter += ' && read = false';
		}

		// Return just the unread count
		if (countOnly) {
			const items = await locals.pb.collection('notifications').getList(1, 1, {
				filter: `profile = "${profileId}" && read = false`
			});

			return json({ count: items.totalItems });
		}

		// Return full notification list (sort by id desc — roughly reverse chronological)
		const items = await locals.pb.collection('notifications').getFullList({
			filter,
			expand: 'title'
		});

		const notifications = items.map((item: any) => ({
			id: item.id,
			profile: item.profile,
			title: item.title || undefined,
			type: item.type,
			read: item.read,
			message: item.message,
			created: item.created,
			expand: item.expand?.title ? { title: item.expand.title } : undefined
		}));

		return json({ items: notifications });
	} catch (err) {
		console.error('Failed to fetch notifications:', err);
		return json({ error: 'Failed to fetch notifications' }, { status: 500 });
	}
};

export const PATCH: RequestHandler = async ({ locals, cookies, request }) => {
	locals.pb.autoCancellation(false);

	const result = await getVerifiedProfile(locals, cookies);
	if (result instanceof Response) return result;

	const { profileId } = result;

	const body = await request.json();

	try {
		// Mark all notifications as read
		if (body.all === true) {
			const unread = await locals.pb.collection('notifications').getFullList({
				filter: `profile = "${profileId}" && read = false`
			});

			for (const item of unread) {
				await locals.pb.collection('notifications').update(item.id, { read: true });
			}

			return json({ success: true, updated: unread.length });
		}

		// Mark a single notification as read
		if (body.id) {
			const record = await locals.pb.collection('notifications').getOne(body.id);
			if (record.profile !== profileId) {
				return json({ error: 'Notification does not belong to this profile' }, { status: 403 });
			}

			await locals.pb.collection('notifications').update(body.id, { read: true });

			return json({ success: true });
		}

		return json({ error: 'Provide "id" or "all: true"' }, { status: 400 });
	} catch (err) {
		console.error('Failed to mark notification as read:', err);
		return json({ error: 'Failed to update notification' }, { status: 500 });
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
		const record = await locals.pb.collection('notifications').getOne(id);
		if (record.profile !== profileId) {
			return json({ error: 'Notification does not belong to this profile' }, { status: 403 });
		}

		await locals.pb.collection('notifications').delete(id);

		return json({ success: true });
	} catch (err) {
		console.error('Failed to delete notification:', err);
		return json({ error: 'Failed to delete notification' }, { status: 500 });
	}
};
