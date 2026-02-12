import { Router } from 'express';
import multer from 'multer';
import { body } from 'express-validator';
import { auth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/response.js';
import * as Auth from '../controllers/auth.controller.js';
import * as Users from '../controllers/users.controller.js';
import * as Projects from '../controllers/projects.controller.js';
import * as Issues from '../controllers/issues.controller.js';
import * as Search from '../controllers/search.controller.js';
import * as Reports from '../controllers/reports.controller.js';

const upload = multer({ dest: 'uploads/', limits: { fileSize: 10 * 1024 * 1024 } });

export const apiRouter = Router();

// Auth
apiRouter.post('/auth/register', [body('name').notEmpty(), body('email').isEmail(), body('password').isLength({ min: 8 })], asyncHandler(Auth.register));
apiRouter.post('/auth/login', [body('email').isEmail(), body('password').notEmpty()], asyncHandler(Auth.login));
apiRouter.get('/auth/me', auth(), asyncHandler(Auth.me));

// Users
apiRouter.get('/users', auth(), asyncHandler(Users.listUsers));
apiRouter.get('/users/:id', auth(), asyncHandler(Users.getUser));
apiRouter.get('/users/search/email', auth(), asyncHandler(Users.findUserByEmail));
apiRouter.post('/users', auth(), [body('name').notEmpty(), body('email').isEmail()], asyncHandler(Users.createUser));
apiRouter.patch('/users/:id', auth(), upload.single('avatar'), asyncHandler(Users.updateUser));
apiRouter.post('/users/seed', auth(), asyncHandler(Users.seedUsers));

// Projects
apiRouter.get('/projects', auth(), asyncHandler(Projects.listProjects));
apiRouter.post('/projects', auth(), [body('name').notEmpty(), body('key').notEmpty().isString().isLength({ min: 2, max: 10 })], asyncHandler(Projects.createProject));
apiRouter.get('/projects/:id', auth(), asyncHandler(Projects.getProject));
apiRouter.patch('/projects/:id', auth(), asyncHandler(Projects.updateProject));
apiRouter.delete('/projects/:id', auth(), asyncHandler(Projects.deleteProject));

// Membership
apiRouter.get('/projects/:id/members', auth(), asyncHandler(Projects.listMembers));
apiRouter.post('/projects/:id/members', auth(), [body('userId').notEmpty()], asyncHandler(Projects.addMember));
apiRouter.delete('/projects/:id/members/:userId', auth(), asyncHandler(Projects.removeMember));

// Issues
apiRouter.get('/projects/:id/issues', auth(), asyncHandler(Issues.listIssues));
apiRouter.post('/projects/:id/issues', auth(), [body('title').notEmpty()], asyncHandler(Issues.createIssue));
apiRouter.get('/issues/:id', auth(), asyncHandler(Issues.getIssue));
apiRouter.patch('/issues/:id', auth(), asyncHandler(Issues.updateIssue));
apiRouter.delete('/issues/:id', auth(), asyncHandler(Issues.deleteIssue));
apiRouter.patch('/issues/:id/status', auth(), [body('status').notEmpty()], asyncHandler(Issues.updateStatus));
apiRouter.patch('/issues/:id/assignee', auth(), [body('assigneeId').notEmpty()], asyncHandler(Issues.updateAssignee));
apiRouter.get('/issues/timeline', auth(), asyncHandler(Issues.getTimeline));

// Comments
apiRouter.get('/issues/:id/comments', auth(), asyncHandler(Issues.listComments));
apiRouter.post('/issues/:id/comments', auth(), [body('text').notEmpty()], asyncHandler(Issues.createComment));
apiRouter.patch('/comments/:id', auth(), [body('text').notEmpty()], asyncHandler(Issues.updateComment));
apiRouter.delete('/comments/:id', auth(), asyncHandler(Issues.deleteComment));

// Uploads & Attachments
apiRouter.post('/uploads', auth(), upload.single('file'), (req, res) => res.json({ success: true, data: { url: `/uploads/${req.file.filename}`, mime: req.file.mimetype, size: req.file.size } }));
apiRouter.post('/issues/:id/attachments', auth(), upload.single('file'), asyncHandler(Issues.attachFile));
apiRouter.delete('/issues/:id/attachments/:attachmentId', auth(), asyncHandler(Issues.detachFile));

// Search
apiRouter.get('/search/issues', auth(), asyncHandler(Search.searchIssues));
apiRouter.post('/search/issues', auth(), asyncHandler(Search.searchIssues));
apiRouter.get('/search/saved', auth(), asyncHandler(Search.listSaved));
apiRouter.post('/search/saved', auth(), [body('name').notEmpty()], asyncHandler(Search.saveSearch));
apiRouter.delete('/search/saved/:id', auth(), asyncHandler(Search.deleteSaved));

// Reports
apiRouter.get('/reports/summary', auth(), asyncHandler(Reports.summary));
apiRouter.get('/reports/throughput', auth(), asyncHandler(Reports.throughput));

// Notifications (stubs)
apiRouter.get('/notifications', auth(), (_req, res) => res.json({ success: true, data: [] }));
apiRouter.patch('/notifications/:id/read', auth(), (_req, res) => res.json({ success: true, data: { read: true } }));

// Settings (project)
apiRouter.get('/settings/project/:id', auth(), (_req, res) => res.json({ success: true, data: { workflow: ['todo','in-progress','peer-review','done'] } }));
apiRouter.patch('/settings/project/:id', auth(), (_req, res) => res.json({ success: true, data: { updated: true } }));


