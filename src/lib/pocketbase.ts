import PocketBase from 'pocketbase';
import { PUBLIC_POCKETBASE_URL } from '$env/static/public';

/**
 * Browser-side PocketBase client instance
 * This is a singleton used in client-side code
 */
const pb = new PocketBase(PUBLIC_POCKETBASE_URL);

// Enable auto-cancellation for duplicate requests
pb.autoCancellation(false);

export default pb;
