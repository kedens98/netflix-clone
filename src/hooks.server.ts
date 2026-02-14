import PocketBase from 'pocketbase';
import { PUBLIC_POCKETBASE_URL } from '$env/static/public';
import { redirect, type Handle } from '@sveltejs/kit';

/**
 * SvelteKit server hook for PocketBase authentication
 * Creates a per-request PocketBase instance and handles auth state
 */
export const handle: Handle = async ({ event, resolve }) => {
	// Create a fresh PocketBase instance for this request
	event.locals.pb = new PocketBase(PUBLIC_POCKETBASE_URL);

	// Load auth state from cookie
	event.locals.pb.authStore.loadFromCookie(event.request.headers.get('cookie') || '');

	try {
		// Refresh auth if valid
		if (event.locals.pb.authStore.isValid) {
			await event.locals.pb.collection('users').authRefresh();
			event.locals.user = event.locals.pb.authStore.record;
		}
	} catch (_) {
		// Clear auth on error (invalid/expired token)
		event.locals.pb.authStore.clear();
		event.locals.user = null;
	}

	// Route guards
	const path = event.url.pathname;
	const isAuthRoute = path.startsWith('/auth');
	const isProfilesRoute = path.startsWith('/profiles');
	const isLoggedIn = !!event.locals.user;

	if (!isLoggedIn && !isAuthRoute) {
		throw redirect(303, '/auth/login');
	}

	if (isLoggedIn && isAuthRoute) {
		throw redirect(303, '/profiles');
	}

	if (isLoggedIn && !isProfilesRoute && !isAuthRoute) {
		const activeProfile = event.cookies.get('kflix_profile');
		if (!activeProfile) {
			throw redirect(303, '/profiles');
		}
	}

	const response = await resolve(event);

	// Send updated auth cookie to client
	response.headers.append(
		'set-cookie',
		event.locals.pb.authStore.exportToCookie({ httpOnly: false })
	);

	return response;
};
