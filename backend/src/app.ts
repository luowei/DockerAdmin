import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { errorHandler } from './middleware/error.middleware';
import { rateLimiter } from './middleware/ratelimit.middleware';
import authRoutes from './routes/auth.routes';
import containerRoutes from './routes/container.routes';
import projectRoutes from './routes/project.routes';
import monitoringRoutes from './routes/monitoring.routes';
import scheduleRoutes from './routes/schedule.routes';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging
app.use(morgan('combined'));

// Rate limiting
app.use('/api', rateLimiter);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/projects', projectRoutes);
app.use('/api/v1/containers', containerRoutes);
app.use('/api/v1/monitoring', monitoringRoutes);
app.use('/api/v1/schedules', scheduleRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
  });
});

// Error handler
app.use(errorHandler);

export default app;
