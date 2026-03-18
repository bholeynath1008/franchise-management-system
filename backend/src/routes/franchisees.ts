import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db';
import { authenticate, requireSuperAdmin, canAccessFranchise } from '../middleware/auth';

const router = Router();

// GET /api/franchisees
router.get('/', authenticate, (req: Request, res: Response) => {
  const { status, search, page = '1', limit = '20' } = req.query;
  let list = [...db.franchisees];

  // Role-based filtering
  if (req.user?.role === 'franchisee_owner') {
    list = list.filter(f => req.user?.franchiseIds?.includes(f.id));
  } else if (req.user?.role === 'location_manager') {
    list = list.filter(f => req.user?.franchiseIds?.includes(f.id));
  }

  if (status && status !== 'all') list = list.filter(f => f.status === status);
  if (search) {
    const q = String(search).toLowerCase();
    list = list.filter(f => f.name.toLowerCase().includes(q) || f.owner.toLowerCase().includes(q));
  }

  const total = list.length;
  const pageNum = parseInt(String(page));
  const limitNum = parseInt(String(limit));
  const paginated = list.slice((pageNum - 1) * limitNum, pageNum * limitNum);

  res.json({ data: paginated, total, page: pageNum, limit: limitNum });
});

// GET /api/franchisees/:id
router.get('/:id', authenticate, (req: Request, res: Response) => {
  const f = db.franchisees.find(f => f.id === req.params.id);
  if (!f) return res.status(404).json({ error: 'Franchisee not found' });
  if (!canAccessFranchise(req.user!.id, f.id)) return res.status(403).json({ error: 'Access denied' });
  return res.json(f);
});

// POST /api/franchisees
router.post('/', authenticate, requireSuperAdmin, (req: Request, res: Response) => {
  const { name, owner, ownerId, plan, phone, address, royaltyRate } = req.body;
  if (!name || !owner) return res.status(400).json({ error: 'Name and owner are required' });

  const newF = {
    id: `f_${uuidv4()}`,
    name,
    owner,
    ownerId: ownerId || '',
    status: 'active' as const,
    plan: plan || 'Standard',
    joinDate: new Date().toISOString().split('T')[0],
    locationCount: 0,
    complianceScore: 100,
    phone: phone || '',
    address: address || '',
    royaltyRate: royaltyRate || 6.0,
  };
  db.franchisees.push(newF);
  db.activityLog.unshift({ id: uuidv4(), action: 'New franchisee created', actor: req.user!.name, actorId: req.user!.id, target: name, targetId: newF.id, entityType: 'franchisee', franchiseId: newF.id, timestamp: new Date().toISOString() });
  return res.status(201).json(newF);
});

// PUT /api/franchisees/:id
router.put('/:id', authenticate, requireSuperAdmin, (req: Request, res: Response) => {
  const idx = db.franchisees.findIndex(f => f.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Franchisee not found' });
  db.franchisees[idx] = { ...db.franchisees[idx], ...req.body, id: req.params.id };
  return res.json(db.franchisees[idx]);
});

// DELETE /api/franchisees/:id
router.delete('/:id', authenticate, requireSuperAdmin, (req: Request, res: Response) => {
  const idx = db.franchisees.findIndex(f => f.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Franchisee not found' });
  db.franchisees.splice(idx, 1);
  return res.json({ message: 'Franchisee deleted' });
});

export default router;
