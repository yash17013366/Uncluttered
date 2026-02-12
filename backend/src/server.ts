import { createApp } from './app.js';
import { connectDB } from './startup/db.js';
import { loadEnv } from './startup/env.js';

// Handle unhandled promise rejections
process.on('unhandledRejection', (err: Error) => {
	console.error('Unhandled Promise Rejection:', err);
	// Don't exit the process, just log the error
});

// Handle uncaught exceptions
process.on('uncaughtException', (err: Error) => {
	console.error('Uncaught Exception:', err);
	// Don't exit the process for uncaught exceptions either, but log them
});

async function bootstrap() {
	loadEnv();
	await connectDB();
	const app = createApp();
	const port = process.env.PORT ? Number(process.env.PORT) : 4000;
	app.listen(port, () => {
		console.log(`UNCLUTTERED API listening on http://localhost:${port}`);
	});
}

bootstrap().catch((err) => {
	console.error('Failed to start server', err);
	process.exit(1);
});


