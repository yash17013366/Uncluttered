import { validationResult } from 'express-validator';
import xss from 'xss';
import { Issue, Comment, IssueAttachment, File } from '../models/Issue.js';
import { Membership } from '../models/Project.js';
import { ok, ApiError } from '../utils/response.js';

export const listIssues = async (req: any, res: any) => {
	const { id: projectId } = req.params;
	const { status, q, page = 1, limit = 20 } = req.query as any;
	const filter: any = { projectId };
	if (status) filter.status = status;
	if (q) filter.$text = { $search: String(q) };
	const skip = (Number(page) - 1) * Number(limit);
	const [items, total] = await Promise.all([
		Issue.find(filter).skip(skip).limit(Number(limit)).sort({ updatedAt: -1 }),
		Issue.countDocuments(filter)
	]);
	return ok(res, items, { page: Number(page), limit: Number(limit), total });
};

export const createIssue = async (req: any, res: any) => {
	const errors = validationResult(req);
	if (!errors.isEmpty()) throw new ApiError(400, 'Validation failed');
	const { id: projectId } = req.params;
	const { title, description, priority, type, assigneeId } = req.body;
	// generate key like PROJ-123
	const seq = Math.floor(Math.random() * 10000);
	const key = `${(req.body.projectKey || 'PRJ').toUpperCase()}-${seq}`;
	const issue = await Issue.create({
		key,
		title,
		description,
		status: 'todo',
		priority,
		type,
		assigneeId,
		reporterId: req.user.userId,
		projectId
	});
	return ok(res, issue);
};

export const getIssue = async (req: any, res: any) => {
	const issue = await Issue.findById(req.params.id);
	if (!issue) throw new ApiError(404, 'Issue not found');
	return ok(res, issue);
};

export const updateIssue = async (req: any, res: any) => {
	const issue = await Issue.findByIdAndUpdate(req.params.id, req.body, { new: true });
	if (!issue) throw new ApiError(404, 'Issue not found');
	return ok(res, issue);
};

export const deleteIssue = async (req: any, res: any) => {
	await Issue.findByIdAndDelete(req.params.id);
	return ok(res, { deleted: true });
};

export const updateStatus = async (req: any, res: any) => {
	const valid = ['todo','in-progress','peer-review','done'];
	const { status } = req.body;
	if (!valid.includes(status)) throw new ApiError(400, 'Invalid status');
	const update: any = { status, updatedAt: new Date() };
	if (status === 'done') {
		update.resolvedAt = new Date();
	}
	const issue = await Issue.findByIdAndUpdate(req.params.id, update, { new: true });
	return ok(res, issue);
};

export const updateAssignee = async (req: any, res: any) => {
	const { assigneeId } = req.body;
	const issue = await Issue.findById(req.params.id);
	if (!issue) throw new ApiError(404, 'Issue not found');
	const membership = await Membership.findOne({ projectId: issue.projectId, userId: assigneeId });
	if (!membership) throw new ApiError(400, 'Assignee must be a project member');
	issue.assigneeId = assigneeId;
	await issue.save();
	return ok(res, issue);
};

export const listComments = async (req: any, res: any) => {
	const comments = await Comment.find({ issueId: req.params.id }).sort({ createdAt: -1 });
	return ok(res, comments);
};

export const createComment = async (req: any, res: any) => {
	const text = xss(String(req.body.text || ''));
	if (!text) throw new ApiError(400, 'Text required');
	const c = await Comment.create({ issueId: req.params.id, authorId: req.user.userId, text });
	return ok(res, c);
};

export const updateComment = async (req: any, res: any) => {
	const text = xss(String(req.body.text || ''));
	const c = await Comment.findById(req.params.id);
	if (!c) throw new ApiError(404, 'Comment not found');
	if (String(c.authorId) !== req.user.userId) throw new ApiError(403, 'Forbidden');
	c.text = text;
	await c.save();
	return ok(res, c);
};

export const deleteComment = async (req: any, res: any) => {
	const c = await Comment.findById(req.params.id);
	if (!c) return ok(res, { deleted: true });
	if (String(c.authorId) !== req.user.userId) throw new ApiError(403, 'Forbidden');
	await c.deleteOne();
	return ok(res, { deleted: true });
};

export const attachFile = async (req: any, res: any) => {
	const fileDoc = await File.create({ url: `/uploads/${req.file.filename}`, mime: req.file.mimetype, size: req.file.size, uploadedBy: req.user.userId });
	const link = await IssueAttachment.create({ issueId: req.params.id, fileId: fileDoc.id });
	return ok(res, { file: fileDoc, attachment: link });
};

export const detachFile = async (req: any, res: any) => {
	await IssueAttachment.findByIdAndDelete(req.params.attachmentId);
	return ok(res, { deleted: true });
};

export const getTimeline = async (req: any, res: any) => {
	const { projectId } = req.query;
	const filter: any = {};
	if (projectId) filter.projectId = projectId;

	const issues = await Issue.find(filter)
		.select('title status createdAt resolvedAt projectId reporterId assigneeId _id')
		.populate('reporterId', 'name email avatarUrl')
		.populate('assigneeId', 'name email avatarUrl')
		.sort({ createdAt: -1 })
		.lean();

	const timeline = issues.map((issue: any) => ({
		id: issue._id.toString(),
		title: issue.title,
		status: issue.status,
		createdAt: issue.createdAt,
		resolvedAt: issue.resolvedAt || null,
		projectId: issue.projectId.toString(),
		createdBy: issue.reporterId ? { id: String(issue.reporterId._id), name: issue.reporterId.name, email: issue.reporterId.email, avatarUrl: issue.reporterId.avatarUrl } : null,
		assignee: issue.assigneeId ? { id: String(issue.assigneeId._id), name: issue.assigneeId.name, email: issue.assigneeId.email, avatarUrl: issue.assigneeId.avatarUrl } : null,
	}));

	return ok(res, timeline);
};


