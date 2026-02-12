import { ok } from '../utils/response.js';
import { Issue } from '../models/Issue.js';

export const summary = async (req: any, res: any) => {
	const { projectId } = req.query;
	const match: any = projectId ? { projectId } : {};
	const data = await Issue.aggregate([
		{ $match: match },
		{ $group: { _id: '$status', count: { $sum: 1 } } }
	]);
	return ok(res, data);
};

export const throughput = async (req: any, res: any) => {
	const { projectId } = req.query;
	const match: any = projectId ? { projectId } : {};
	const data = await Issue.aggregate([
		{ $match: match },
		{ $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, created: { $sum: 1 } } },
		{ $sort: { _id: 1 } }
	]);
	return ok(res, data);
};


