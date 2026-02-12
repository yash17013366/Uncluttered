import mongoose, { Schema, Types } from 'mongoose';

export interface IIssue {
	key: string;
	title: string;
	description?: string;
	status: 'todo' | 'in-progress' | 'peer-review' | 'done';
	priority: 'low' | 'medium' | 'high' | 'critical';
	type: 'story' | 'bug' | 'task' | 'epic';
	assigneeId?: Types.ObjectId;
	reporterId: Types.ObjectId;
	projectId: Types.ObjectId;
	resolvedAt?: Date;
}

const IssueSchema = new Schema<IIssue>({
	key: { type: String, required: true, index: true },
	title: { type: String, required: true },
	description: String,
	status: { type: String, enum: ['todo', 'in-progress', 'peer-review', 'done'], default: 'todo', index: true },
	priority: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
	type: { type: String, enum: ['story', 'bug', 'task', 'epic'], default: 'story' },
	assigneeId: { type: Schema.Types.ObjectId, ref: 'User' },
	reporterId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
	projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
	resolvedAt: Date
}, { timestamps: true });

IssueSchema.index({ title: 'text', description: 'text', key: 'text' });

export const Issue = mongoose.model<IIssue>('Issue', IssueSchema);

export interface IComment {
	issueId: Types.ObjectId;
	authorId: Types.ObjectId;
	text: string;
}

const CommentSchema = new Schema<IComment>({
	issueId: { type: Schema.Types.ObjectId, ref: 'Issue', index: true, required: true },
	authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
	text: { type: String, required: true }
}, { timestamps: true });

export const Comment = mongoose.model<IComment>('Comment', CommentSchema);

export interface IFile {
	url: string;
	mime: string;
	size: number;
	uploadedBy: Types.ObjectId;
}

const FileSchema = new Schema<IFile>({
	url: { type: String, required: true },
	mime: { type: String, required: true },
	size: { type: Number, required: true },
	uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

export const File = mongoose.model<IFile>('File', FileSchema);

export interface IIssueAttachment {
	issueId: Types.ObjectId;
	fileId: Types.ObjectId;
}

const IssueAttachmentSchema = new Schema<IIssueAttachment>({
	issueId: { type: Schema.Types.ObjectId, ref: 'Issue', required: true },
	fileId: { type: Schema.Types.ObjectId, ref: 'File', required: true }
}, { timestamps: true });

IssueAttachmentSchema.index({ issueId: 1, fileId: 1 }, { unique: true });

export const IssueAttachment = mongoose.model<IIssueAttachment>('IssueAttachment', IssueAttachmentSchema);


