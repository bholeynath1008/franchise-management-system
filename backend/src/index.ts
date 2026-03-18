import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { seedDatabase } from './db';
import authRouter from './routes/auth';
import franchiseesRouter from './routes/franchisees';
import royaltiesRouter from './routes/royalties';
import tasksRouter from './routes/tasks';
import ticketsRouter from './routes/tickets';
import {
  salesRouter,
  locationsRouter,
  announcementsRouter,
  usersRouter,
  activityRouter,
} from './routes/misc';

const app = express();
const PORT = process.env.PORT || 4000;

// ---- Middleware ----
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000'], credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));

// ---- Request logger with role info ----
app.use((req, _res, next) => {
  const auth = req.headers.authorization;
  if (auth?.startsWith('Bearer mock_token_')) {
    const userId = auth.replace('Bearer mock_token_', '');
    const { db } = require('./db');
    const user = db.users.find((u: { id: string }) => u.id === userId);
    if (user) req.user = user;
  }
  next();
});

// ---- Health check ----
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'FranchiseForge API' });
});

// ---- API Routes ----
app.use('/api/auth', authRouter);
app.use('/api/franchisees', franchiseesRouter);
app.use('/api/royalties', royaltiesRouter);
app.use('/api/tasks', tasksRouter);
app.use('/api/tickets', ticketsRouter);
app.use('/api/sales', salesRouter);
app.use('/api/locations', locationsRouter);
app.use('/api/announcements', announcementsRouter);
app.use('/api/users', usersRouter);
app.use('/api/activity', activityRouter);

// ---- Upload mock endpoint ----
app.post('/api/upload', (_req, res) => {
  const mockUrl = `https://mock-storage.franchiseforge.dev/uploads/${Date.now()}_file.pdf`;
  setTimeout(() => {
    res.json({ url: mockUrl, filename: `upload_${Date.now()}.pdf`, size: Math.round(Math.random() * 5000) + 'KB' });
  }, 800);
});

// ---- Dashboard stats endpoint ----
app.get('/api/dashboard/stats', (req, res) => {
  const { db } = require('./db');
  const user = req.user;
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const stats = {
    totalFranchisees: db.franchisees.length,
    activeFranchisees: db.franchisees.filter((f: { status: string }) => f.status === 'active').length,
    totalLocations: db.locations.length,
    openTickets: db.tickets.filter((t: { status: string }) => t.status === 'open' || t.status === 'in_progress').length,
    pendingTasks: db.tasks.filter((t: { status: string }) => t.status === 'pending' || t.status === 'in_progress').length,
    totalSalesYTD: db.salesReports.reduce((s: number, r: { grossSales: number }) => s + r.grossSales, 0),
    totalRoyaltiesCollected: db.royalties.filter((r: { status: string }) => r.status === 'paid').reduce((s: number, r: { amountPaid: number }) => s + r.amountPaid, 0),
    overdueRoyalties: db.royalties.filter((r: { status: string }) => r.status === 'overdue').reduce((s: number, r: { amountDue: number }) => s + r.amountDue, 0),
    overdueRoyaltyCount: db.royalties.filter((r: { status: string }) => r.status === 'overdue').length,
  };

  return res.json(stats);
});

// ---- 404 ----
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ---- Error handler ----
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

// ---- Start ----
seedDatabase();
app.listen(PORT, () => {
  console.log(`\n🚀 FranchiseForge API running on http://localhost:${PORT}`);
  console.log(`📋 Health: http://localhost:${PORT}/health`);
  console.log(`\n🔑 Test credentials:`);
  console.log(`   Super Admin:       admin@franchiseforge.com / admin123`);
  console.log(`   Franchisor Staff:  ops@franchiseforge.com / ops123`);
  console.log(`   Franchisee Owner:  owner1@pizzapalace.com / owner123`);
  console.log(`   Location Manager:  mgr1@pizzapalace.com / mgr123\n`);
});

export default app;
