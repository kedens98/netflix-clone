import { fail, redirect } from '@sveltejs/kit';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request, locals }) => {
		const data = await request.formData();
		const email = data.get('email') as string;
		const password = data.get('password') as string;
		const passwordConfirm = data.get('passwordConfirm') as string;

		if (!email || !password || !passwordConfirm) {
			return fail(400, { error: 'All fields are required', email });
		}

		if (password !== passwordConfirm) {
			return fail(400, { error: 'Passwords do not match', email });
		}

		if (password.length < 8) {
			return fail(400, { error: 'Password must be at least 8 characters', email });
		}

		try {
			await locals.pb.collection('users').create({
				email,
				password,
				passwordConfirm,
				emailVisibility: true
			});

			// Auto-login after successful signup
			await locals.pb.collection('users').authWithPassword(email, password);
		} catch (err: any) {
			const message = err?.response?.data?.email?.message;
			if (message) {
				return fail(400, { error: message, email });
			}
			return fail(400, { error: 'Could not create account. Please try again.', email });
		}

		redirect(303, '/profiles/manage');
	}
};
