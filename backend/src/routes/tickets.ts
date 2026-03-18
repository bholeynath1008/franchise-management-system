import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db';
import { authenticate, canAccessFranchise } from '../middleware/auth';

const router = Router();

// GET /api/tickets
router.get('/', authenticate, (req: Request, res: Response) => {
  const { status, priority, franchiseId, page = '1', limit = '20' } = req.query;
  let list = [...db.tickets];

  const user = req.user!;
  if (user.role === 'franchisee_owner') {
    list = list.filter(t => user.franchiseIds?.includes(t.franchiseId));
  } else if (user.role === 'location_manager') {
    list = list.filter(t =>
      (t.locationId && user.locationIds?.includes(t.locationId)) ||
      user.franchiseIds?.includes(t.franchiseId)
    );
  }

  if (franchiseId) list = list.filter(t => t.franchiseId === franchiseId);
  if (status && status !== 'all') list = list.filter(t => t.status === status);
  if (priority && priority !== 'all') list = list.filter(t => t.priority === priority);

  const total = list.length;
  const pageNum = parseInt(String(page));
  const limitNum = parseInt(String(limit));
  const paginated = list.slice((pageNum - 1) * limitNum, pageNum * limitNum);

  const summary = {
    open: list.filter(t => t.status === 'open').length,
    in_progress: list.filter(t => t.status === 'in_progress').length,
    resolved: list.filter(t => t.status === 'resolved').length,
    high: list.filter(t => t.priority === 'high').length,
  };

  res.json({ data: paginated, total, page: pageNum, limit: limitNum, summary });
});

// GET /api/tickets/:id
router.get('/:id', authenticate, (req: Request, res: Response) => {
  const t = db.tickets.find(t => t.id === req.params.id);
  if (!t) return res.status(404).json({ error: 'Ticket not found' });
  if (!canAccessFranchise(req.user!.id, t.franchiseId)) return res.status(403).json({ error: 'Access denied' });
  return res.json(t);
});

// POST /api/tickets
router.post('/', authenticate, (req: Request, res: Response) => {
  const { title, description, priority, locationId } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });

  const user = req.user!;
  const franchiseId = user.franchiseIds?.[0] || req.body.franchiseId;
  if (!franchiseId && !['super_admin', 'franchisor_staff'].includes(user.role)) {
    return res.status(400).json({ error: 'franchiseId is required' });
  }

  const ticket = {
    id: `tk_${uuidv4()}`,
    title, description: description || '',
    franchiseId: franchiseId || 'hq',
    locationId: locationId || null,
    priority: priority || 'medium',
    status: 'open' as const,
    createdBy: user.id,
    createdByName: user.name,
    createdAt: new Date().toISOString().split('T')[0],
    assignedTo: null, assignedToName: null,
    resolvedAt: null, replies: [],
  };
  db.tickets.unshift(ticket);
  db.activityLog.unshift({ id: uuidv4(), action: 'Support ticket opened', actor: user.name, actorId: user.id, target: title, targetId: ticket.id, entityType: 'ticket', franchiseId: ticket.franchiseId, timestamp: new Date().toISOString() });
  return res.status(201).json(ticket);
});

// PUT /api/tickets/:id/resolve
router.put('/:id/resolve', authenticate, (req: Request, res: Response) => {
  const idx = db.tickets.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Ticket not found' });
  db.tickets[idx] = { ...db.tickets[idx], status: 'resolved', resolvedAt: new Date().toISOString().split('T')[0] };
  db.activityLog.unshift({ id: uuidv4(), action: 'Ticket resolved', actor: req.user!.name, actorId: req.user!.id, target: db.tickets[idx].title, targetId: req.params.id, entityType: 'ticket', franchiseId: db.tickets[idx].franchiseId, timestamp: new Date().toISOString() });
  return res.json(db.tickets[idx]);
});

// POST /api/tickets/:id/reply
router.post('/:id/reply', authenticate, (req: Request, res: Response) => {
  const idx = db.tickets.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Ticket not found' });
  if (!canAccessFranchise(req.user!.id, db.tickets[idx].franchiseId)) return res.status(403).json({ error: 'Access denied' });

  const reply = {
    id: uuidv4(),
    authorId: req.user!.id,
    authorName: req.user!.name,
    body: req.body.body || '',
    createdAt: new Date().toISOString().split('T')[0],
  };
  db.tickets[idx].replies.push(reply);
  if (db.tickets[idx].status === 'open' && ['super_admin', 'franchisor_staff'].includes(req.user!.role)) {
    db.tickets[idx].status = 'in_progress';
    db.tickets[idx].assignedTo = req.user!.id;
    db.tickets[idx].assignedToName = req.user!.name;
  }
  return res.json(db.tickets[idx]);
});

// PUT /api/tickets/:id/assign
router.put('/:id/assign', authenticate, (req: Request, res: Response) => {
  if (!['super_admin', 'franchisor_staff'].includes(req.user!.role)) return res.status(403).json({ error: 'Forbidden' });
  const idx = db.tickets.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const assignee = db.users.find(u => u.id === req.body.assignedTo);
  db.tickets[idx] = { ...db.tickets[idx], assignedTo: req.body.assignedTo, assignedToName: assignee?.name || null, status: 'in_progress' };
  return res.json(db.tickets[idx]);
});

export default router;
