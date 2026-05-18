import express, { json } from 'express';
import cors from 'cors';
import subscriptionRoutes from './routes/subscription.routes.js';

const app = express();

app.use(cors({
  origin: process.env.CORS_ORIGIN || '*'
}));
app.use(json());

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'sms-backend' });
});

app.use('/api/subscriptions', subscriptionRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

export default app;
