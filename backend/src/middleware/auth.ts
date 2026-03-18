import { Request, Response, NextFunction } from 'express';
import { db } from '../db';
import type { UserRole } from '../types';

// Mock token format: "mock_token_{userId}"
export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: missing token' });
    return;
  }

  const token = authHeader.split(' ')[1];
  if (!token.startsWith('mock_token_')) {
    res.status(401).json({ error: 'Unauthorized: invalid token' });
    return;
  }

  const userId = token.replace('mock_token_', '');
  const user = db.users.find(u => u.id === userId);
  if (!user || !user.isActive) {
    res.status(401).json({ error: 'Unauthorized: user not found or inactive' });
    return;
  }

  req.user = user;
  next();
}

export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: `Forbidden: requires role ${roles.join(' or ')}` });
      return;
    }
    next();
  };
}

export function requireHQ(req: Request, res: Response, next: NextFunction): void {
  if (!req.user || !['super_admin', 'franchisor_staff'].includes(req.user.role)) {
    res.status(403).json({ error: 'Forbidden: HQ access only' });
    return;
  }
  next();
}

export function requireSuperAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.user || req.user.role !== 'super_admin') {
    res.status(403).json({ error: 'Forbidden: Super Admin access only' });
    return;
  }
  next();
}

// Check if user can access a franchisee's data
export function canAccessFranchise(userId: string, franchiseId: string): boolean {
  const user = db.users.find(u => u.id === userId);
  if (!user) return false;
  if (['super_admin', 'franchisor_staff'].includes(user.role)) return true;
  return user.franchiseIds?.includes(franchiseId) ?? false;
}

// Check if user can access a location's data
export function canAccessLocation(userId: string, locationId: string): boolean {
  const user = db.users.find(u => u.id === userId);
  if (!user) return false;
  if (['super_admin', 'franchisor_staff'].includes(user.role)) return true;
  if (user.role === 'franchisee_owner') {
    const { db: database } = require('../db');
    const location = database.locations.find((l: { id: string }) => l.id === locationId);
    return location ? user.franchiseIds?.includes(location.franchiseId) ?? false : false;
  }
  return user.locationIds?.includes(locationId) ?? false;
}
