import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import ticketRoutes from './routes/ticket.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req: Request, _res: Response, next: NextFunction) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Health check endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', service: 'IssuePulse API Server' });
});

// Main entity REST API router
app.use('/api/tickets', ticketRoutes);

// Catch-all for undefined routes
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Endpoint không tồn tại' });
});

// Global error handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Đã xảy ra lỗi hệ thống' });
});

// Start listening if not imported as module
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`🚀 IssuePulse Backend Server running on http://localhost:${PORT}`);
    console.log(`📋 REST API ready at http://localhost:${PORT}/api/tickets`);
  });
}

export default app;
