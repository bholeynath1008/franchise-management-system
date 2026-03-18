import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db';
import { authenticate } from '../middleware/auth';

const router = Router();

// GET /api/tasks
router.get('/', authenticate, (req: Request, res: Response) => {
  const { status, priority, assignedTo, page = '1', limit = '50' } = req.query;
  let list = [...db.tasks];

  const user = req.user!;
  if (user.role === 'franchisee_owner') {
    list = list.filter(t =>
      t.assignedType === 'global' ||
      (t.assignedType === 'franchisee' && user.franchiseIds?.includes(t.assignedTo)) ||
      (t.assignedType === 'location' && user.locationIds?.includes(t.assignedTo))
    );
  } else if (user.role === 'location_manager') {
    list = list.filter(t =>
      t.assignedType === 'global' ||
      (t.assignedType === 'location' && user.locationIds?.includes(t.assignedTo))
    );
  }

  if (status && status !== 'all') list = list.filter(t => t.status === status);
  if (priority && priority !== 'all') list = list.filter(t => t.priority === priority);
  if (assignedTo) list = list.filter(t => t.assignedTo === assignedTo);

  const total = list.length;
  const pageNum = parseInt(String(page));
  const limitNum = parseInt(String(limit));
  const paginated = list.slice((pageNum - 1) * limitNum, pageNum * limitNum);

  res.json({ data: paginated, total, page: pageNum, limit: limitNum });
});

// POST /api/tasks
router.post('/', authenticate, (req: Request, res: Response) => {
  if (!['super_admin', 'franchisor_staff'].includes(req.user!.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const { title, description, assignedTo, assignedType, assignedToName, priority, dueDate } = req.body;
  if (!title || !assignedTo) return res.status(400).json({ error: 'Title and assignedTo are required' });

  const newTask = {
    id: `t_${uuidv4()}`,
    title, description: description || '',
    assignedTo, assignedType: assignedType || 'global',
    assignedToName: assignedToName || assignedTo,
    priority: priority || 'medium',
    status: 'pending' as const,
    dueDate: dueDate || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    createdBy: req.user!.id,
    createdAt: new Date().toISOString().split('T')[0],
    completedAt: null, completedBy: null, photoProofUrl: null,
  };
  db.tasks.unshift(newTask);
  return res.status(201).json(newTask);
});

// PUT /api/tasks/:id/complete
router.put('/:id/complete', authenticate, (req: Request, res: Response) => {
  const idx = db.tasks.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Task not found' });

  const task = db.tasks[idx];
  const user = req.user!;
  const hasAccess =
    ['super_admin', 'franchisor_staff'].includes(user.role) ||
    (user.role === 'franchisee_owner' && (task.assignedType === 'global' || user.franchiseIds?.includes(task.assignedTo))) ||
    (user.role === 'location_manager' && (task.assignedType === 'global' || user.locationIds?.includes(task.assignedTo)));

  if (!hasAccess) return res.status(403).json({ error: 'Access denied' });

  db.tasks[idx] = {
    ...task,
    status: 'completed',
    completedAt: new Date().toISOString().split('T')[0],
    completedBy: user.id,
    photoProofUrl: req.body.photoProofUrl || null,
  };
  db.activityLog.unshift({ id: uuidv4(), action: 'Task marked complete', actor: user.name, actorId: user.id, target: task.title, targetId: task.id, entityType: 'task', franchiseId: null, timestamp: new Date().toISOString() });
  return res.json(db.tasks[idx]);
});

// PUT /api/tasks/:id
router.put('/:id', authenticate, (req: Request, res: Response) => {
  if (!['super_admin', 'franchisor_staff'].includes(req.user!.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const idx = db.tasks.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Task not found' });
  db.tasks[idx] = { ...db.tasks[idx], ...req.body, id: req.params.id };
  return res.json(db.tasks[idx]);
});

// DELETE /api/tasks/:id
router.delete('/:id', authenticate, (req: Request, res: Response) => {
  if (!['super_admin', 'franchisor_staff'].includes(req.user!.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const idx = db.tasks.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  db.tasks.splice(idx, 1);
  return res.json({ message: 'Task deleted' });
});

export default router;
