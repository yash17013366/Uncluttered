import mongoose, { Schema, Types } from 'mongoose';

export interface ISavedSearch {
	userId: Types.ObjectId;
	name: string;
	filters: any;
}
const SavedSearchSchema = new Schema<ISavedSearch>({
	userId: { type: Schema.Types.ObjectId, ref: 'User', index: true, required: true },
	name: { type: String, required: true },
	filters: { type: Schema.Types.Mixed, required: true }
}, { timestamps: true });
export const SavedSearch = mongoose.model<ISavedSearch>('SavedSearch', SavedSearchSchema);

export interface ITeam { name: string; description?: string; }
const TeamSchema = new Schema<ITeam>({ name: { type: String, required: true }, description: String }, { timestamps: true });
export const Team = mongoose.model<ITeam>('Team', TeamSchema);

export interface ITeamMember { teamId: Types.ObjectId; userId: Types.ObjectId; role: 'owner'|'maintainer'|'member'; }
const TeamMemberSchema = new Schema<ITeamMember>({
	teamId: { type: Schema.Types.ObjectId, ref: 'Team', required: true },
	userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
	role: { type: String, enum: ['owner','maintainer','member'], default: 'member' }
}, { timestamps: true });
TeamMemberSchema.index({ teamId:1, userId:1 }, { unique: true });
export const TeamMember = mongoose.model<ITeamMember>('TeamMember', TeamMemberSchema);

export interface INotification { userId: Types.ObjectId; type: string; payload: any; readAt?: Date; }
const NotificationSchema = new Schema<INotification>({
	userId: { type: Schema.Types.ObjectId, ref: 'User', index: true, required: true },
	type: { type: String, required: true },
	payload: Schema.Types.Mixed,
	readAt: Date
}, { timestamps: true });
export const Notification = mongoose.model<INotification>('Notification', NotificationSchema);

export interface IProjectSetting { projectId: Types.ObjectId; workflow?: string[]; preferences?: any; }
const ProjectSettingSchema = new Schema<IProjectSetting>({
	projectId: { type: Schema.Types.ObjectId, ref: 'Project', unique: true, required: true },
	workflow: [String],
	preferences: Schema.Types.Mixed
}, { timestamps: true });
export const ProjectSetting = mongoose.model<IProjectSetting>('ProjectSetting', ProjectSettingSchema);


