import { validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { ApiError, ok } from '../utils/response.js';

export const register = async (req: any, res: any) => {
	const errors = validationResult(req);
	if (!errors.isEmpty()) throw new ApiError(400, 'Validation failed');
	const { name, email, password } = req.body;
	const existing = await User.findOne({ email });
	if (existing) throw new ApiError(409, 'Email already registered');
	const passwordHash = await bcrypt.hash(password, 10);
	const user = await User.create({ name, email, passwordHash });
	return ok(res, { id: user.id, name: user.name, email: user.email });
};

export const login = async (req: any, res: any) => {
	const errors = validationResult(req);
	if (!errors.isEmpty()) throw new ApiError(400, 'Validation failed');
	const { email, password } = req.body;
	const user = await User.findOne({ email });
	if (!user) throw new ApiError(401, 'Invalid credentials');
	const match = await bcrypt.compare(password, user.passwordHash);
	if (!match) throw new ApiError(401, 'Invalid credentials');
	const token = jwt.sign({ userId: user.id, role: 'user' }, process.env.JWT_SECRET!, { expiresIn: '7d' });
	return ok(res, { token, user: { id: user.id, name: user.name, email: user.email } });
};

export const me = async (req: any, res: any) => {
	const user = await User.findById(req.user.userId);
	if (!user) throw new ApiError(404, 'User not found');
	return ok(res, { id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl, role: user.role });
};


