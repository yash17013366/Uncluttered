import mongoose, { Schema, Types } from 'mongoose';

export interface IProject {
	name: string;
	key: string;
	description?: string;
	leadId: Types.ObjectId;
}

const ProjectSchema = new Schema<IProject>({
	name: { type: String, required: true },
	key: { type: String, required: true, unique: true },
	description: String,
	leadId: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

export const Project = mongoose.model<IProject>('Project', ProjectSchema);

export interface IMembership {
	projectId: Types.ObjectId;
	userId: Types.ObjectId;
	role: 'owner' | 'maintainer' | 'member';
}

const MembershipSchema = new Schema<IMembership>({
	projectId: { type: Schema.Types.ObjectId, ref: 'Project', index: true, required: true },
	userId: { type: Schema.Types.ObjectId, ref: 'User', index: true, required: true },
	role: { type: String, enum: ['owner', 'maintainer', 'member'], default: 'member' }
}, { timestamps: true });

MembershipSchema.index({ projectId: 1, userId: 1 }, { unique: true });

export const Membership = mongoose.model<IMembership>('Membership', MembershipSchema);


