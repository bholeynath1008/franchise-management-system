import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db';
import { authenticate, requireSuperAdmin } from '../middleware/auth';

// ============================================================
// SALES REPORTS
// ============================================================
export const salesRouter = Router();

salesRouter.get('/', authenticate, (req: Request, res: Response) => {
  const { franchiseId, locationId, status, page = '1', limit = '30' } = req.query;
  let list = [...db.salesReports];

  const user = req.user!;
  if (user.role === 'franchisee_owner') {
    list = list.filter(r => user.franchiseIds?.includes(r.franchiseId));
  } else if (user.role === 'location_manager') {
    list = list.filter(r => user.locationIds?.includes(r.locationId));
  }

  if (franchiseId) list = list.filter(r => r.franchiseId === franchiseId);
  if (locationId) list = list.filter(r => r.locationId === locationId);
  if (status && status !== 'all') list = list.filter(r => r.status === status);

  const summary = {
    totalGross: list.reduce((s, r) => s + r.grossSales, 0),
    totalNet: list.reduce((s, r) => s + r.netSales, 0),
    totalRoyalty: list.reduce((s, r) => s + r.royaltyDue, 0),
    count: list.length,
  };

  const pageNum = parseInt(String(page));
  const limitNum = parseInt(String(limit));
  const paginated = list.slice((pageNum - 1) * limitNum, pageNum * limitNum);

  res.json({ data: paginated, total: list.length, page: pageNum, limit: limitNum, summary });
});

salesRouter.post('/', authenticate, (req: Request, res: Response) => {
  const { franchiseId, locationId, month, grossSales, netSales, notes } = req.body;
  if (!franchiseId || !locationId || !month || !grossSales) {
    return res.status(400).json({ error: 'franchiseId, locationId, month, grossSales are required' });
  }
  const user = req.user!;
  if (user.role === 'franchisee_owner' && !user.franchiseIds?.includes(franchiseId)) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const franchise = db.franchisees.find(f => f.id === franchiseId);
  const royaltyRate = franchise?.royaltyRate ?? 6;
  const net = netSales || Math.round(grossSales * 0.97);
  const royaltyDue = Math.round(net * royaltyRate / 100);

  const report = {
    id: `s_${uuidv4()}`,
    franchiseId, locationId, month,
    grossSales: parseInt(grossSales),
    netSales: net,
    royaltyDue,
    status: 'submitted' as const,
    submittedAt: new Date().toISOString().split('T')[0],
    submittedBy: user.id,
    attachmentUrl: req.body.attachmentUrl || null,
    notes: notes || '',
  };
  db.salesReports.unshift(report);
  db.activityLog.unshift({ id: uuidv4(), action: 'Sales report submitted', actor: user.name, actorId: user.id, target: `${locationId} — ${month}`, targetId: report.id, entityType: 'sales_report', franchiseId, timestamp: new Date().toISOString() });
  return res.status(201).json(report);
});

salesRouter.put('/:id/approve', authenticate, (req: Request, res: Response) => {
  if (!['super_admin', 'franchisor_staff'].includes(req.user!.role)) return res.status(403).json({ error: 'Forbidden' });
  const idx = db.salesReports.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  db.salesReports[idx] = { ...db.salesReports[idx], status: 'approved' };
  return res.json(db.salesReports[idx]);
});

// ============================================================
// LOCATIONS
// ============================================================
export const locationsRouter = Router();

locationsRouter.get('/', authenticate, (req: Request, res: Response) => {
  const { franchiseId, state, search } = req.query;
  let list = [...db.locations];

  const user = req.user!;
  if (user.role === 'franchisee_owner') list = list.filter(l => user.franchiseIds?.includes(l.franchiseId));
  else if (user.role === 'location_manager') list = list.filter(l => user.locationIds?.includes(l.id));

  if (franchiseId) list = list.filter(l => l.franchiseId === franchiseId);
  if (state) list = list.filter(l => l.state === state);
  if (search) {
    const q = String(search).toLowerCase();
    list = list.filter(l => l.name.toLowerCase().includes(q) || l.city.toLowerCase().includes(q));
  }

  res.json({ data: list, total: list.length });
});

locationsRouter.post('/', authenticate, requireSuperAdmin, (req: Request, res: Response) => {
  const { name, franchiseId, city, state, address, manager, managerId, phone, openedDate } = req.body;
  if (!name || !franchiseId) return res.status(400).json({ error: 'name and franchiseId required' });

  const franchise = db.franchisees.find(f => f.id === franchiseId);
  const newLoc = {
    id: `l_${uuidv4()}`,
    name, franchiseId,
    franchiseName: franchise?.name || '',
    city: city || '', state: state || '',
    address: address || '',
    manager: manager || '',
    managerId: managerId || '',
    status: 'active' as const,
    monthSales: 0,
    phone: phone || '',
    openedDate: openedDate || new Date().toISOString().split('T')[0],
  };
  db.locations.push(newLoc);
  if (franchise) franchise.locationCount += 1;
  return res.status(201).json(newLoc);
});

// ============================================================
// ANNOUNCEMENTS
// ============================================================
export const announcementsRouter = Router();

announcementsRouter.get('/', authenticate, (req: Request, res: Response) => {
  let list = [...db.announcements].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime();
  });
  res.json({ data: list, total: list.length });
});

announcementsRouter.post('/', authenticate, (req: Request, res: Response) => {
  if (!['super_admin', 'franchisor_staff'].includes(req.user!.role)) return res.status(403).json({ error: 'Forbidden' });
  const { title, body, audience, priority, pinned } = req.body;
  if (!title || !body) return res.status(400).json({ error: 'title and body required' });

  const ann = {
    id: `a_${uuidv4()}`,
    title, body,
    sentBy: req.user!.id,
    sentByName: req.user!.name,
    sentAt: new Date().toISOString().split('T')[0],
    audience: audience || 'all',
    priority: priority || 'medium',
    pinned: pinned || false,
  };
  db.announcements.unshift(ann);
  db.activityLog.unshift({ id: uuidv4(), action: 'Announcement sent', actor: req.user!.name, actorId: req.user!.id, target: title, targetId: ann.id, entityType: 'announcement', franchiseId: null, timestamp: new Date().toISOString() });
  return res.status(201).json(ann);
});

announcementsRouter.delete('/:id', authenticate, requireSuperAdmin, (req: Request, res: Response) => {
  const idx = db.announcements.findIndex(a => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  db.announcements.splice(idx, 1);
  return res.json({ message: 'Deleted' });
});

// ============================================================
// USERS
// ============================================================
export const usersRouter = Router();

usersRouter.get('/', authenticate, requireSuperAdmin, (_req: Request, res: Response) => {
  const safe = db.users.map(({ password: _pw, ...u }) => u);
  res.json({ data: safe, total: safe.length });
});

usersRouter.post('/', authenticate, requireSuperAdmin, (req: Request, res: Response) => {
  const { email, password, name, role, franchiseIds, locationIds } = req.body;
  if (!email || !password || !name || !role) return res.status(400).json({ error: 'Missing required fields' });
  if (db.users.find(u => u.email === email)) return res.status(409).json({ error: 'Email already exists' });

  const newUser = {
    id: `u_${uuidv4()}`,
    email, password, name, role,
    avatarColor: ['blue', 'emerald', 'amber', 'purple'][Math.floor(Math.random() * 4)],
    franchiseIds: franchiseIds || null,
    locationIds: locationIds || null,
    createdAt: new Date().toISOString().split('T')[0],
    isActive: true,
  };
  db.users.push(newUser);
  const { password: _pw, ...safe } = newUser;
  return res.status(201).json(safe);
});

usersRouter.put('/:id/deactivate', authenticate, requireSuperAdmin, (req: Request, res: Response) => {
  const idx = db.users.findIndex(u => u.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  if (db.users[idx].role === 'super_admin') return res.status(400).json({ error: 'Cannot deactivate super admin' });
  db.users[idx].isActive = false;
  return res.json({ message: 'User deactivated' });
});

// ============================================================
// ACTIVITY LOG
// ============================================================
export const activityRouter = Router();

activityRouter.get('/', authenticate, (req: Request, res: Response) => {
  const { franchiseId, page = '1', limit = '30' } = req.query;
  let list = [...db.activityLog];

  const user = req.user!;
  if (user.role === 'franchisee_owner') {
    list = list.filter(a => !a.franchiseId || user.franchiseIds?.includes(a.franchiseId));
  } else if (user.role === 'location_manager') {
    list = list.filter(a => user.franchiseIds?.includes(a.franchiseId || ''));
  }

  if (franchiseId) list = list.filter(a => a.franchiseId === franchiseId);

  const pageNum = parseInt(String(page));
  const limitNum = parseInt(String(limit));
  const paginated = list.slice((pageNum - 1) * limitNum, pageNum * limitNum);

  res.json({ data: paginated, total: list.length, page: pageNum, limit: limitNum });
});
