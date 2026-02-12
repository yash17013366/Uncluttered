import jwt from 'jsonwebtoken';
import { ApiError } from '../utils/response.js';

export interface AuthUser {
	userId: string;
	role: 'owner' | 'maintainer' | 'member' | 'user' | 'admin';
}

export function auth(required = true) {
	return (req: any, _res: any, next: any) => {
		const header = req.headers.authorization || '';
		const token = header.startsWith('Bearer ') ? header.slice(7) : req.cookies?.token;
		if (!token) {
			if (required) return next(new ApiError(401, 'Unauthorized'));
			else return next();
		}
		try {
			const payload = jwt.verify(token, process.env.JWT_SECRET!) as AuthUser;
			req.user = payload;
			return next();
		} catch {
			return next(new ApiError(401, 'Invalid token'));
		}
	};
}

export function requireRoles(roles: Array<AuthUser['role']>) {
	return (req: any, _res: any, next: any) => {
		const role = (req.user?.role || 'user') as AuthUser['role'];
		if (!roles.includes(role)) return next(new ApiError(403, 'Forbidden'));
		return next();
	};
}


