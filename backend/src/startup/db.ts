import mongoose from 'mongoose';

export async function connectDB() {
	const uri = process.env.MONGO_URI!;
	await mongoose.connect(uri);
	mongoose.connection.on('connected', () => console.log('MongoDB connected'));
}


