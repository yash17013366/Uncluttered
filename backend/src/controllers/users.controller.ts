import { validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import { ok, ApiError } from '../utils/response.js';
import { User } from '../models/User.js';

export const getUser = async (req: any, res: any) => {
	const user = await User.findById(req.params.id).select('name email avatarUrl role createdAt');
	if (!user) throw new ApiError(404, 'User not found');
	return ok(res, user);
};

export const updateUser = async (req: any, res: any) => {
	const update: any = {};
	if (req.body.name) update.name = req.body.name;
	if (req.file) update.avatarUrl = `/uploads/${req.file.filename}`;
	const user = await User.findByIdAndUpdate(req.params.id, update, { new: true }).select('name email avatarUrl role');
	if (!user) throw new ApiError(404, 'User not found');
	return ok(res, user);
};

export const findUserByEmail = async (req: any, res: any) => {
	const { email } = req.query;
	if (!email) throw new ApiError(400, 'Email required');
	const user = await User.findOne({ email }).select('_id name email avatarUrl role');
	if (!user) throw new ApiError(404, 'User not found');
	return ok(res, user);
};

export const createUser = async (req: any, res: any) => {
	const errors = validationResult(req);
	if (!errors.isEmpty()) throw new ApiError(400, 'Validation failed');
	const { name, email } = req.body;
	const existing = await User.findOne({ email });
	if (existing) throw new ApiError(409, 'Email already registered');
	// Create user without password (they'll need to set it later)
	const tempPassword = Math.random().toString(36).slice(-12) + Math.random().toString(36).slice(-12);
	const passwordHash = await bcrypt.hash(tempPassword, 10);
	const user = await User.create({ name, email, passwordHash, role: 'user' });
	return ok(res, { _id: user._id, id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl, role: user.role });
};

export const listUsers = async (_req: any, res: any) => {
    const users = await User.find({}).select('_id name email avatarUrl role createdAt');
    return ok(res, users);
};

export const seedUsers = async (_req: any, res: any) => {
    const seeds = [
        { name: 'Alice Johnson', email: 'alice@example.com' },
        { name: 'Bob Singh', email: 'bob@example.com' },
        { name: 'Charlie Zhang', email: 'charlie@example.com' },
        { name: 'Dana Kim', email: 'dana@example.com' },
    ];

    const created: any[] = [];
    for (const s of seeds) {
        const existing = await User.findOne({ email: s.email });
        if (existing) {
            created.push({ _id: existing._id, name: existing.name, email: existing.email, avatarUrl: existing.avatarUrl, role: existing.role });
            continue;
        }
        const tempPassword = Math.random().toString(36).slice(-12) + Math.random().toString(36).slice(-12);
        const passwordHash = await bcrypt.hash(tempPassword, 10);
        const user = await User.create({ name: s.name, email: s.email, passwordHash, role: 'user' });
        created.push({ _id: user._id, name: user.name, email: user.email, avatarUrl: user.avatarUrl, role: user.role });
    }

    return ok(res, created, { count: created.length });
};


