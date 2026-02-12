import { ApiError } from '../utils/response.js';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: any, _req: any, res: any, _next: any) {
	if (err instanceof ApiError) {
		return res.status(err.status).json({ success: false, error: { message: err.message, code: err.code } });
	}
	console.error(err);
	return res.status(500).json({ success: false, error: { message: 'Internal Server Error' } });
}


