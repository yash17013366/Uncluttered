import { ok } from '../utils/response.js';
import { Issue } from '../models/Issue.js';
import { SavedSearch } from '../models/Other.js';

export const searchIssues = async (req: any, res: any) => {
	const { query, status, priority, type, assignee, project, page = 1, limit = 20 } = req.method === 'GET' ? req.query : req.body;
	const filter: any = {};
	if (query) filter.$text = { $search: String(query) };
	if (status) filter.status = { $in: Array.isArray(status) ? status : String(status).split(',') };
	if (priority) filter.priority = { $in: Array.isArray(priority) ? priority : String(priority).split(',') };
	if (type) filter.type = { $in: Array.isArray(type) ? type : String(type).split(',') };
	if (assignee) filter.assigneeId = { $in: Array.isArray(assignee) ? assignee : String(assignee).split(',') };
	if (project) filter.projectId = { $in: Array.isArray(project) ? project : String(project).split(',') };
	const skip = (Number(page) - 1) * Number(limit);
	const [items, total] = await Promise.all([
		Issue.find(filter).skip(skip).limit(Number(limit)).sort({ updatedAt: -1 }),
		Issue.countDocuments(filter)
	]);
	return ok(res, items, { page: Number(page), limit: Number(limit), total });
};

export const listSaved = async (req: any, res: any) => {
	const items = await SavedSearch.find({ userId: req.user.userId }).sort({ createdAt: -1 });
	return ok(res, items);
};

export const saveSearch = async (req: any, res: any) => {
	const { name, filters } = req.body;
	const item = await SavedSearch.create({ userId: req.user.userId, name, filters });
	return ok(res, item);
};

export const deleteSaved = async (req: any, res: any) => {
	await SavedSearch.findOneAndDelete({ _id: req.params.id, userId: req.user.userId });
	return ok(res, { deleted: true });
};


