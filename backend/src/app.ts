import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { apiRouter } from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp() {
	const app = express();
	app.use(helmet());
	app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') || true, credentials: true }));
	app.use(cookieParser());
	app.use(express.json({ limit: '10mb' }));
	app.use(express.urlencoded({ extended: true }));
	app.use(compression());
	app.use(morgan('dev'));
	app.use('/uploads', express.static('uploads'));
	app.use(rateLimit({ windowMs: 60_000, max: 120 }));

	app.get('/health', (_req, res) => res.json({ ok: true }));
	app.use('/api', apiRouter);
	app.use(errorHandler);
	return app;
}


