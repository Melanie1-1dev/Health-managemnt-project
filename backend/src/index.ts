import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.js';
import aiRoutes from './routes/ai.js';
import appointmentRoutes from './routes/appointments.js';
import medicationRoutes from './routes/medications.js';
import maternalRoutes from './routes/maternal.js';
import mentalRoutes from './routes/mental.js';
import telemedicineRoutes from './routes/telemedicine.js';
import reportRoutes from './routes/reports.js';
import analyticsRoutes from './routes/analytics.js';
import facilityRoutes from './routes/facilities.js';
import tipRoutes from './routes/tips.js';
import notificationRoutes from './routes/notifications.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'HealthConnect Rwanda API',
    aiProvider: process.env.AI_PROVIDER || 'mock',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/medications', medicationRoutes);
app.use('/api/maternal', maternalRoutes);
app.use('/api/mental', mentalRoutes);
app.use('/api/telemedicine', telemedicineRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/facilities', facilityRoutes);
app.use('/api/tips', tipRoutes);
app.use('/api/notifications', notificationRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`🏥 HealthConnect Rwanda API running on http://localhost:${PORT}`);
  console.log(`🤖 AI Provider: ${process.env.AI_PROVIDER || 'mock'}`);
});

export default app;
