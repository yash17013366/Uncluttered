import { validationResult } from 'express-validator';
import { Project, Membership } from '../models/Project.js';
import { ok, ApiError } from '../utils/response.js';

export const listProjects = async (req: any, res: any) => {
	const page = Number(req.query.page || 1);
	const limit = Number(req.query.limit || 20);
	const skip = (page - 1) * limit;
	const [items, total] = await Promise.all([
		Project.find().skip(skip).limit(limit).sort({ createdAt: -1 }),
		Project.countDocuments()
	]);
	return ok(res, items, { page, limit, total });
};

export const createProject = async (req: any, res: any) => {
	const errors = validationResult(req);
	if (!errors.isEmpty()) throw new ApiError(400, 'Validation failed');
	const { name, key, description } = req.body;
	const project = await Project.create({ name, key, description, leadId: req.user.userId });
	await Membership.create({ projectId: project.id, userId: req.user.userId, role: 'owner' });
	return ok(res, project);
};

export const getProject = async (req: any, res: any) => {
	const project = await Project.findById(req.params.id);
	if (!project) throw new ApiError(404, 'Project not found');
	return ok(res, project);
};

export const updateProject = async (req: any, res: any) => {
	const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true });
	if (!project) throw new ApiError(404, 'Project not found');
	return ok(res, project);
};

export const deleteProject = async (req: any, res: any) => {
	await Project.findByIdAndDelete(req.params.id);
	await Membership.deleteMany({ projectId: req.params.id });
	return ok(res, { deleted: true });
};

export const listMembers = async (req: any, res: any) => {
	const members = await Membership.find({ projectId: req.params.id }).populate('userId', 'name email');
	return ok(res, members);
};

export const addMember = async (req: any, res: any) => {
	const { userId, role } = req.body;
	const m = await Membership.findOneAndUpdate(
		{ projectId: req.params.id, userId },
		{ $set: { role: role || 'member' } },
		{ upsert: true, new: true, setDefaultsOnInsert: true }
	);
	return ok(res, m);
};

export const removeMember = async (req: any, res: any) => {
	await Membership.findOneAndDelete({ projectId: req.params.id, userId: req.params.userId });
	return ok(res, { deleted: true });
};


