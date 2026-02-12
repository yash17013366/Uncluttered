export function ok(res: any, data: any = {}, meta: any = {}) {
	return res.json({ success: true, data, meta });
}

export class ApiError extends Error {
	status: number;
	code?: string;
	constructor(status: number, message: string, code?: string) {
		super(message);
		this.status = status;
		this.code = code;
	}
}

// Wrapper for async route handlers to catch errors and pass them to Express error handler
export function asyncHandler(fn: (req: any, res: any, next: any) => Promise<any>) {
	return (req: any, res: any, next: any) => {
		Promise.resolve(fn(req, res, next)).catch(next);
	};
}


