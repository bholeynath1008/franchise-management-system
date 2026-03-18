import { useTranslation } from 'react-i18next';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { Building2, DollarSign, AlertTriangle, Ticket, CheckSquare, TrendingUp } from 'lucide-react';
import {
  StatCard, StatCardSkeleton, Card, CardHeader, CardTitle, CardContent,
  StatusBadge, PriorityBadge, ProgressBar, Avatar, EmptyState,
} from '@/components/ui';
import {
  useGetDashboardStatsQuery, useGetFranchiseesQuery,
  useGetTicketsQuery, useGetActivityQuery, useGetRoyaltiesQuery,
} from '@/features/api';
import { fmt, relativeTime, labelStatus } from '@/lib/utils';

const MONTHS = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'];
const SALES_DATA = MONTHS.map((m, i) => ({
  month: m,
  total: [2180000, 2340000, 2410000, 2580000, 2720000, 2850000][i],
}));

const ROYALTY_COLORS = ['#10b981', '#f59e0b', '#ef4444'];

export function SuperAdminDashboard() {
  const { t } = useTranslation();
  const { data: stats, isLoading: statsLoading } = useGetDashboardStatsQuery();
  const { data: franchiseesData } = useGetFranchiseesQuery({});
  const { data: ticketsData } = useGetTicketsQuery({ status: 'open' });
  const { data: activityData } = useGetActivityQuery({});
  const { data: royaltiesData } = useGetRoyaltiesQuery({});

  const royaltyPieData = royaltiesData ? [
    { name: 'Paid', value: royaltiesData.data.filter(r => r.status === 'paid').length },
    { name: 'Pending', value: royaltiesData.data.filter(r => r.status === 'pending').length },
    { name: 'Overdue', value: royaltiesData.data.filter(r => r.status === 'overdue').length },
  ] : [];

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {statsLoading ? (
          Array.from({ length: 5 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : stats ? (
          <>
            <StatCard label={t('dashboard.totalSalesYTD')} value={fmt(stats.totalSalesYTD)} change="↑ 12.4% vs last year" changeType="up" accent="blue" icon={<TrendingUp />} />
            <StatCard label={t('dashboard.royaltiesCollected')} value={fmt(stats.totalRoyaltiesCollected)} change="Q1 2025 on track" changeType="up" accent="emerald" icon={<DollarSign />} />
            <StatCard label={t('dashboard.overdueRoyalties')} value={fmt(stats.overdueRoyalties)} change={`${stats.overdueRoyaltyCount} franchisees`} changeType="down" accent="red" icon={<AlertTriangle />} />
            <StatCard label={t('dashboard.openTickets')} value={stats.openTickets} change="Needs attention" changeType="flat" accent="amber" icon={<Ticket />} />
            <StatCard label={t('dashboard.pendingTasks')} value={stats.pendingTasks} change="Across all units" changeType="flat" accent="purple" icon={<CheckSquare />} />
          </>
        ) : null}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Monthly Sales — All Franchises</CardTitle>
            <span className="text-xs text-muted-foreground">Last 6 months</span>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={SALES_DATA} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={v => `$${(v / 1e6).toFixed(1)}M`} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
                  labelStyle={{ color: '#94a3b8' }}
                  formatter={(v: number) => [fmt(v), 'Total Sales']}
                />
                <Area type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={2} fill="url(#salesGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Royalty Status</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={royaltyPieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {royaltyPieData.map((_, i) => (
                    <Cell key={i} fill={ROYALTY_COLORS[i]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} labelStyle={{ color: '#94a3b8' }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Franchisee performance + Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.performanceLeaderboard')}</CardTitle>
            <button className="text-xs text-blue-400 hover:text-blue-300">View All</button>
          </CardHeader>
          <CardContent className="p-0">
            {franchiseesData?.data.slice(0, 7).map((f, i) => (
              <div key={f.id} className="flex items-center gap-3 px-5 py-3 border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0 ${
                  i === 0 ? 'bg-amber-500/20 text-amber-300' :
                  i === 1 ? 'bg-slate-400/20 text-slate-300' :
                  i === 2 ? 'bg-orange-700/20 text-orange-400' :
                  'bg-muted text-muted-foreground'}`}>
                  {i + 1}
                </div>
                <Avatar name={f.name} color="blue" size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{f.name}</p>
                  <ProgressBar value={f.complianceScore} color="auto" />
                </div>
                <StatusBadge status={f.status} />
                <span className="text-sm font-bold text-foreground min-w-[40px] text-right">{f.complianceScore}%</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.recentActivity')}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {activityData?.data.slice(0, 8).map(a => (
              <div key={a.id} className="flex items-start gap-3 px-5 py-3 border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                <div className="w-2 h-2 rounded-full bg-blue-400 flex-shrink-0 mt-1.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{a.action}</p>
                  <p className="text-xs text-muted-foreground truncate">{a.actor} · {a.target}</p>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">{relativeTime(a.timestamp)}</span>
              </div>
            )) ?? <EmptyState title="No activity yet" />}
          </CardContent>
        </Card>
      </div>

      {/* High-priority tickets */}
      <Card>
        <CardHeader>
          <CardTitle>High Priority Alerts</CardTitle>
          <button className="text-xs text-blue-400 hover:text-blue-300">View All Tickets</button>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {['Ticket', 'Franchisee', 'Priority', 'Status', 'Created', 'Assigned'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ticketsData?.data.filter(t => t.priority === 'high').slice(0, 5).map(ticket => (
                <tr key={ticket.id} className="data-table-row">
                  <td className="px-5 py-3">
                    <p className="font-medium text-foreground">{ticket.title}</p>
                    <p className="text-xs text-muted-foreground truncate max-w-xs">{ticket.description.slice(0, 60)}…</p>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground text-xs">{ticket.franchiseId}</td>
                  <td className="px-5 py-3"><PriorityBadge priority={ticket.priority} /></td>
                  <td className="px-5 py-3"><StatusBadge status={ticket.status} /></td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{ticket.createdAt}</td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{ticket.assignedToName ?? 'Unassigned'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
