import React from 'react';
import { cn, statusBadge, priorityBadge, labelStatus } from '@/lib/utils';
import type { TaskPriority } from '@/types';

// ---- Badge ----
interface BadgeProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'status' | 'priority' | 'custom';
  status?: string;
  priority?: TaskPriority;
}
export function Badge({ children, className, variant = 'custom', status, priority }: BadgeProps) {
  let base = 'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold tracking-wide';
  if (variant === 'status' && status) base = cn(base, statusBadge(status));
  else if (variant === 'priority' && priority) base = cn(base, priorityBadge(priority));
  else base = cn(base, 'bg-slate-500/15 text-slate-300 border border-slate-500/20');
  return <span className={cn(base, className)}>{children}</span>;
}

export function StatusBadge({ status }: { status: string }) {
  return <Badge variant="status" status={status}>{labelStatus(status)}</Badge>;
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return <Badge variant="priority" priority={priority}>{priority.charAt(0).toUpperCase() + priority.slice(1)}</Badge>;
}

// ---- Stat Card ----
interface StatCardProps {
  label: string;
  value: string | number;
  change?: string;
  changeType?: 'up' | 'down' | 'flat';
  icon?: React.ReactNode;
  accent?: 'blue' | 'emerald' | 'amber' | 'red' | 'purple';
}
export function StatCard({ label, value, change, changeType = 'flat', icon, accent = 'blue' }: StatCardProps) {
  const accentMap: Record<string, string> = {
    blue: 'from-blue-500/10 to-transparent border-blue-500/20',
    emerald: 'from-emerald-500/10 to-transparent border-emerald-500/20',
    amber: 'from-amber-500/10 to-transparent border-amber-500/20',
    red: 'from-red-500/10 to-transparent border-red-500/20',
    purple: 'from-purple-500/10 to-transparent border-purple-500/20',
  };
  const changeColor = changeType === 'up' ? 'text-emerald-400' : changeType === 'down' ? 'text-red-400' : 'text-slate-400';
  const changeIcon = changeType === 'up' ? '▲' : changeType === 'down' ? '▼' : '→';
  return (
    <div className={cn('stat-card bg-gradient-to-br border', accentMap[accent])}>
      {icon && <div className="absolute top-4 right-4 opacity-40 text-xl">{icon}</div>}
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">{label}</p>
      <p className="text-3xl font-bold text-foreground leading-none mb-2">{value}</p>
      {change && (
        <p className={cn('text-xs flex items-center gap-1', changeColor)}>
          <span>{changeIcon}</span><span>{change}</span>
        </p>
      )}
    </div>
  );
}

// ---- Loading Skeleton ----
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-md bg-muted/50', className)} />;
}

export function StatCardSkeleton() {
  return (
    <div className="stat-card bg-card border border-border">
      <Skeleton className="h-3 w-24 mb-3" />
      <Skeleton className="h-8 w-32 mb-2" />
      <Skeleton className="h-3 w-20" />
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4 p-3 border-b border-border">
          {Array.from({ length: cols }).map((_, j) => (
            <Skeleton key={j} className="h-4 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}

// ---- Card wrapper ----
export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('bg-card border border-border rounded-xl', className)}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('flex items-center justify-between p-5 border-b border-border', className)}>{children}</div>;
}

export function CardTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return <h3 className={cn('text-sm font-semibold text-foreground', className)}>{children}</h3>;
}

export function CardContent({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('p-5', className)}>{children}</div>;
}

// ---- Empty state ----
export function EmptyState({ icon, title, description, action }: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {icon && <div className="text-4xl mb-4 opacity-40">{icon}</div>}
      <p className="font-semibold text-foreground mb-1">{title}</p>
      {description && <p className="text-sm text-muted-foreground mb-4">{description}</p>}
      {action}
    </div>
  );
}

// ---- Progress bar ----
export function ProgressBar({ value, max = 100, color = 'blue' }: { value: number; max?: number; color?: string }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  const colorMap: Record<string, string> = {
    blue: 'bg-blue-500',
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    red: 'bg-red-500',
    auto: pct >= 80 ? 'bg-emerald-500' : pct >= 60 ? 'bg-amber-500' : 'bg-red-500',
  };
  return (
    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
      <div
        className={cn('h-full rounded-full transition-all duration-500', colorMap[color] ?? colorMap.blue)}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

// ---- Avatar ----
export function Avatar({ name, color, size = 'md' }: { name: string; color: string; size?: 'sm' | 'md' | 'lg' }) {
  const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const sizes = { sm: 'w-7 h-7 text-xs', md: 'w-9 h-9 text-sm', lg: 'w-11 h-11 text-base' };
  const colors: Record<string, string> = {
    blue: 'bg-blue-500/20 text-blue-300',
    emerald: 'bg-emerald-500/20 text-emerald-300',
    amber: 'bg-amber-500/20 text-amber-300',
    purple: 'bg-purple-500/20 text-purple-300',
    cyan: 'bg-cyan-500/20 text-cyan-300',
  };
  return (
    <div className={cn('rounded-full flex items-center justify-center font-semibold flex-shrink-0', sizes[size], colors[color] ?? colors.blue)}>
      {initials}
    </div>
  );
}
