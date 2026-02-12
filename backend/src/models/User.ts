import mongoose, { Schema } from 'mongoose';

export interface IUser {
	name: string;
	email: string;
	passwordHash: string;
	avatarUrl?: string;
	role: 'admin' | 'user';
	createdAt: Date;
	updatedAt: Date;
}

const UserSchema = new Schema<IUser>({
	name: { type: String, required: true },
	email: { type: String, required: true, unique: true, index: true },
	passwordHash: { type: String, required: true },
	avatarUrl: String,
	role: { type: String, enum: ['admin', 'user'], default: 'user' }
}, { timestamps: true });

export const User = mongoose.model<IUser>('User', UserSchema);


