import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import morgan from 'morgan';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import authRoutes from './routes/auth.routes';
import equipmentRoutes from './routes/equipment.routes';

export function createApp() {
  const app = express();

  const allowedOrigins = env.CORS_ORIGIN.split(',').map((o) =>
    o.trim().replace(/\/+$/, '')
  );

  app.use(helmet());
  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
    })
  );
  app.use(cookieParser());
  app.use(express.json({ limit: '10kb' }));

  if (env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  app.get('/api/health', (_req, res) => {
    const dbConnected = mongoose.connection.readyState === 1;
    res.status(dbConnected ? 200 : 503).json({
      success: dbConnected,
      message: dbConnected ? 'Service healthy' : 'Database disconnected',
      data: {
        uptime: process.uptime(),
        database: dbConnected ? 'connected' : 'disconnected',
      },
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/equipment', equipmentRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
