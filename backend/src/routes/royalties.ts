import { Router, Request, Response } from 'express';
import { db } from '../db';
import { authenticate, canAccessFranchise } from '../middleware/auth';

const router = Router();

// GET /api/royalties
router.get('/', authenticate, (req: Request, res: Response) => {
  const { status, franchiseId, page = '1', limit = '20' } = req.query;
  let list = [...db.royalties];

  if (req.user?.role === 'franchisee_owner') {
    list = list.filter(r => req.user?.franchiseIds?.includes(r.franchiseId));
  } else if (req.user?.role === 'location_manager') {
    list = list.filter(r => req.user?.franchiseIds?.includes(r.franchiseId));
  }

  if (franchiseId) list = list.filter(r => r.franchiseId === franchiseId);
  if (status && status !== 'all') list = list.filter(r => r.status === status);

  const total = list.length;
  const pageNum = parseInt(String(page));
  const limitNum = parseInt(String(limit));
  const paginated = list.slice((pageNum - 1) * limitNum, pageNum * limitNum);

  const summary = {
    totalDue: list.reduce((s, r) => s + r.amountDue, 0),
    totalPaid: list.reduce((s, r) => s + r.amountPaid, 0),
    totalOverdue: list.filter(r => r.status === 'overdue').reduce((s, r) => s + r.amountDue, 0),
    overdueCount: list.filter(r => r.status === 'overdue').length,
  };

  res.json({ data: paginated, total, page: pageNum, limit: limitNum, summary });
});

// GET /api/royalties/:id
router.get('/:id', authenticate, (req: Request, res: Response) => {
  const r = db.royalties.find(r => r.id === req.params.id);
  if (!r) return res.status(404).json({ error: 'Royalty record not found' });
  if (!canAccessFranchise(req.user!.id, r.franchiseId)) return res.status(403).json({ error: 'Access denied' });
  return res.json(r);
});

// PUT /api/royalties/:id/pay — mark as paid (admin only)
router.put('/:id/pay', authenticate, (req: Request, res: Response) => {
  if (!['super_admin', 'franchisor_staff'].includes(req.user!.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const idx = db.royalties.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  db.royalties[idx] = {
    ...db.royalties[idx],
    status: 'paid',
    amountPaid: db.royalties[idx].amountDue,
    paidDate: new Date().toISOString().split('T')[0],
  };
  db.activityLog.unshift({ id: `al_${Date.now()}`, action: 'Royalty payment recorded', actor: req.user!.name, actorId: req.user!.id, target: `${db.royalties[idx].franchiseName} — ${db.royalties[idx].period}`, targetId: req.params.id, entityType: 'royalty', franchiseId: db.royalties[idx].franchiseId, timestamp: new Date().toISOString() });
  return res.json(db.royalties[idx]);
});

// POST /api/royalties/:id/remind
router.post('/:id/remind', authenticate, (req: Request, res: Response) => {
  if (!['super_admin', 'franchisor_staff'].includes(req.user!.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const r = db.royalties.find(r => r.id === req.params.id);
  if (!r) return res.status(404).json({ error: 'Not found' });
  return res.json({ message: `Reminder sent to ${r.franchiseName}` });
});

export default router;
