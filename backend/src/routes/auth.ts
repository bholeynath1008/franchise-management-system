import { Router, Request, Response } from 'express';
import { db } from '../db';
import { authenticate } from '../middleware/auth';

const router = Router();

// POST /api/auth/login
router.post('/login', (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = db.users.find(u => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  if (!user.isActive) {
    return res.status(403).json({ error: 'Account is inactive' });
  }

  const token = `mock_token_${user.id}`;
  const { password: _pw, ...safeUser } = user;

  return res.json({
    token,
    user: safeUser,
  });
});

// GET /api/auth/me
router.get('/me', authenticate, (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  const { password: _pw, ...safeUser } = req.user;
  return res.json(safeUser);
});

// POST /api/auth/logout
router.post('/logout', authenticate, (_req: Request, res: Response) => {
  return res.json({ message: 'Logged out successfully' });
});

export default router;
