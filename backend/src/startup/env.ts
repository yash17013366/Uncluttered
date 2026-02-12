import dotenv from 'dotenv';

export function loadEnv() {
	if (process.env.NODE_ENV !== 'production') {
		dotenv.config();
	}
	process.env.JWT_SECRET ||= 'dev-secret-change-me';
	process.env.MONGO_URI ||= 'mongodb://127.0.0.1:27017/uncluttered';
}


