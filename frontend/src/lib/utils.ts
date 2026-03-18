import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { TaskPriority, TaskStatus, TicketStatus, RoyaltyStatus, FranchiseeStatus, SalesReportStatus, UserRole } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function fmt(n: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
}

export function fmtNum(n: number): string {
  return new Intl.NumberFormat('en-US').format(n);
}

export function fmtPct(n: number): string {
  return `${n.toFixed(1)}%`;
}

export function getInitials(name: string): string {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

export function getAvatarBg(color: string): string {
  const map: Record<string, string> = {
    blue: 'bg-blue-500/20 text-blue-300',
    emerald: 'bg-emerald-500/20 text-emerald-300',
    amber: 'bg-amber-500/20 text-amber-300',
    purple: 'bg-purple-500/20 text-purple-300',
    cyan: 'bg-cyan-500/20 text-cyan-300',
    red: 'bg-red-500/20 text-red-300',
  };
  return map[color] ?? 'bg-blue-500/20 text-blue-300';
}

export function priorityColor(p: TaskPriority): string {
  return { high: 'text-red-400', medium: 'text-amber-400', low: 'text-slate-400' }[p];
}

export function priorityBadge(p: TaskPriority): string {
  return {
    high: 'bg-red-500/15 text-red-400 border border-red-500/20',
    medium: 'bg-amber-500/15 text-amber-400 border border-amber-500/20',
    low: 'bg-slate-500/15 text-slate-400 border border-slate-500/20',
  }[p];
}

export function statusBadge(s: TaskStatus | TicketStatus | RoyaltyStatus | FranchiseeStatus | SalesReportStatus | string): string {
  const map: Record<string, string> = {
    active: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20',
    paid: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20',
    resolved: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20',
    completed: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20',
    approved: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20',
    pending: 'bg-amber-500/15 text-amber-400 border border-amber-500/20',
    in_progress: 'bg-blue-500/15 text-blue-400 border border-blue-500/20',
    submitted: 'bg-blue-500/15 text-blue-400 border border-blue-500/20',
    open: 'bg-red-500/15 text-red-400 border border-red-500/20',
    overdue: 'bg-red-500/15 text-red-400 border border-red-500/20',
    warning: 'bg-amber-500/15 text-amber-400 border border-amber-500/20',
    suspended: 'bg-red-500/15 text-red-400 border border-red-500/20',
    rejected: 'bg-red-500/15 text-red-400 border border-red-500/20',
    closed: 'bg-slate-500/15 text-slate-400 border border-slate-500/20',
    inactive: 'bg-slate-500/15 text-slate-400 border border-slate-500/20',
  };
  return map[s] ?? 'bg-slate-500/15 text-slate-400 border border-slate-500/20';
}

export function labelStatus(s: string): string {
  const map: Record<string, string> = {
    in_progress: 'In Progress',
    super_admin: 'Super Admin',
    franchisor_staff: 'HQ Staff',
    franchisee_owner: 'Franchisee Owner',
    location_manager: 'Location Manager',
  };
  return map[s] ?? s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

export function roleLabel(role: UserRole): string {
  const labels: Record<UserRole, string> = {
    super_admin: 'Super Admin',
    franchisor_staff: 'HQ Staff',
    franchisee_owner: 'Franchisee Owner',
    location_manager: 'Location Manager',
  };
  return labels[role] ?? role;
}

export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 2) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}
