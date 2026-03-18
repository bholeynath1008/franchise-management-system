import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { CheckSquare, AlertTriangle, DollarSign, Ticket, TrendingUp, Circle } from 'lucide-react';
import {
  StatCard, Card, CardHeader, CardTitle, CardContent,
  StatusBadge, PriorityBadge, ProgressBar, EmptyState, Skeleton,
} from '@/components/ui';
import {
  useGetFranchiseesQuery, useGetTicketsQuery, useGetTasksQuery,
  useGetRoyaltiesQuery, useGetSalesReportsQuery, useGetLocationsQuery,
  useGetAnnouncementsQuery, useCompleteTaskMutation, useCreateTicketMutation,
} from '@/features/api';
import { useAuth } from '@/features/auth/useAuth';
import { fmt, labelStatus, relativeTime } from '@/lib/utils';

// ============================================================
// FRANCHISOR STAFF DASHBOARD
// ============================================================
export function FranchisorStaffDashboard() {
  const { t } = useTranslation();
  const { data: franchiseesData } = useGetFranchiseesQuery({});
  const { data: ticketsData } = useGetTicketsQuery({});
  const { data: royaltiesData } = useGetRoyaltiesQuery({});
  const { data: tasksData } = useGetTasksQuery({});

  const barData = franchiseesData?.data.map(f => ({ name: f.name.split(' ')[0], score: f.complianceScore })) ?? [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Open Tickets" value={ticketsData?.summary?.open ?? 0} change="Need attention" changeType="down" accent="red" icon={<Ticket />} />
        <StatCard label="In Progress" value={ticketsData?.summary?.in_progress ?? 0} change="Being handled" changeType="flat" accent="blue" icon={<Circle />} />
        <StatCard label="Resolved Today" value={3} change="Good pace" changeType="up" accent="emerald" icon={<CheckSquare />} />
        <StatCard label="Tasks Due This Week" value={tasksData?.data.filter(t => t.status === 'pending').length ?? 0} change="2 high priority" changeType="flat" accent="amber" icon={<AlertTriangle />} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Leaderboard bar chart */}
        <Card>
          <CardHeader><CardTitle>{t('dashboard.performanceLeaderboard')}</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
                  formatter={(v: number) => [`${v}%`, 'Compliance']}
                />
                <Bar dataKey="score" fill="#3b82f6" radius={[4, 4, 0, 0]}
                  label={false} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* My Support Queue */}
        <Card>
          <CardHeader>
            <CardTitle>My Support Queue</CardTitle>
            <span className="text-xs text-muted-foreground">{ticketsData?.data.filter(t => t.status !== 'resolved').length ?? 0} active</span>
          </CardHeader>
          <CardContent className="p-0">
            {ticketsData?.data.filter(t => t.status !== 'resolved').slice(0, 6).map(ticket => (
              <div key={ticket.id} className="flex items-start gap-3 px-5 py-3 border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 mt-1.5 ${ticket.priority === 'high' ? 'bg-red-400' : ticket.priority === 'medium' ? 'bg-amber-400' : 'bg-slate-400'}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{ticket.title}</p>
                  <p className="text-xs text-muted-foreground">{ticket.franchiseId} · {ticket.createdAt}</p>
                </div>
                <StatusBadge status={ticket.status} />
              </div>
            )) ?? <EmptyState title="Queue empty" />}
          </CardContent>
        </Card>
      </div>

      {/* Royalty compliance table */}
      <Card>
        <CardHeader>
          <CardTitle>Royalty Compliance Overview</CardTitle>
          <span className="text-xs text-muted-foreground">{royaltiesData?.summary?.overdueCount ?? 0} overdue</span>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {['Franchisee', 'Period', 'Amount Due', 'Amount Paid', 'Status', 'Due Date'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {royaltiesData?.data.slice(0, 8).map(r => (
                <tr key={r.id} className="data-table-row">
                  <td className="px-5 py-3 font-medium text-foreground">{r.franchiseName}</td>
                  <td className="px-5 py-3 text-muted-foreground">{r.period}</td>
                  <td className="px-5 py-3 font-medium">{fmt(r.amountDue)}</td>
                  <td className={`px-5 py-3 font-medium ${r.amountPaid === r.amountDue ? 'text-emerald-400' : r.amountPaid === 0 ? 'text-red-400' : 'text-amber-400'}`}>
                    {fmt(r.amountPaid)}
                  </td>
                  <td className="px-5 py-3"><StatusBadge status={r.status} /></td>
                  <td className={`px-5 py-3 text-xs ${r.status === 'overdue' ? 'text-red-400 font-medium' : 'text-muted-foreground'}`}>{r.dueDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ============================================================
// FRANCHISEE OWNER DASHBOARD
// ============================================================
export function FranchiseeOwnerDashboard() {
  const { user } = useAuth();
  const franchiseId = user?.franchiseIds?.[0] ?? 'f1';

  const { data: franchiseeData } = useGetFranchiseesQuery({});
  const { data: royaltiesData } = useGetRoyaltiesQuery({ franchiseId });
  const { data: ticketsData } = useGetTicketsQuery({ franchiseId });
  const { data: tasksData } = useGetTasksQuery({});
  const { data: locationsData } = useGetLocationsQuery({ franchiseId });
  const { data: announcementsData } = useGetAnnouncementsQuery();
  const { data: salesData } = useGetSalesReportsQuery({ franchiseId });

  const myFranchise = franchiseeData?.data.find(f => f.id === franchiseId);
  const totalMonthlySales = locationsData?.data.reduce((s, l) => s + l.monthSales, 0) ?? 0;
  const royaltiesPaid = royaltiesData?.data.filter(r => r.status === 'paid').reduce((s, r) => s + r.amountPaid, 0) ?? 0;

  const [completeTask] = useCompleteTaskMutation();
  const [createTicket] = useCreateTicketMutation();
  const [showTicketForm, setShowTicketForm] = useState(false);
  const [ticketTitle, setTicketTitle] = useState('');

  const handleCompleteTask = async (id: string) => {
    try {
      await completeTask({ id }).unwrap();
      toast.success('Task marked as complete!');
    } catch { toast.error('Failed to update task'); }
  };

  const handleCreateTicket = async () => {
    if (!ticketTitle.trim()) { toast.error('Please enter a subject'); return; }
    try {
      await createTicket({ title: ticketTitle, franchiseId, priority: 'medium' }).unwrap();
      toast.success('Ticket submitted!');
      setShowTicketForm(false);
      setTicketTitle('');
    } catch { toast.error('Failed to create ticket'); }
  };

  return (
    <div className="space-y-6">
      {/* Franchise banner */}
      {myFranchise && (
        <div className="flex items-center gap-4 p-4 bg-blue-500/5 border border-blue-500/20 rounded-xl">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center text-white font-bold text-base flex-shrink-0">
            {myFranchise.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="flex-1">
            <p className="font-bold text-foreground">{myFranchise.name}</p>
            <p className="text-xs text-muted-foreground">{myFranchise.locationCount} locations · {myFranchise.plan} Plan · Member since {myFranchise.joinDate}</p>
          </div>
          <StatusBadge status={myFranchise.status} />
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Monthly Sales" value={fmt(totalMonthlySales)} change="↑ 8.2% vs last month" changeType="up" accent="blue" icon={<TrendingUp />} />
        <StatCard label="Royalties Paid (Q1)" value={fmt(royaltiesPaid)} change="On time" changeType="up" accent="emerald" icon={<DollarSign />} />
        <StatCard label="Pending Tasks" value={tasksData?.data.filter(t => t.status === 'pending').length ?? 0} change="Action required" changeType="flat" accent="amber" icon={<CheckSquare />} />
        <StatCard label="Open Tickets" value={ticketsData?.data.filter(t => t.status !== 'resolved').length ?? 0} change={`${ticketsData?.data.filter(t => t.priority === 'high').length ?? 0} high priority`} changeType="flat" accent="purple" icon={<Ticket />} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Compliance + locations */}
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Compliance Score</CardTitle></CardHeader>
            <CardContent className="text-center">
              {myFranchise ? (
                <>
                  <p className={`text-5xl font-black mb-1 ${myFranchise.complianceScore >= 80 ? 'text-emerald-400' : myFranchise.complianceScore >= 60 ? 'text-amber-400' : 'text-red-400'}`}>
                    {myFranchise.complianceScore}
                  </p>
                  <p className="text-xs text-muted-foreground mb-3">out of 100</p>
                  <ProgressBar value={myFranchise.complianceScore} color="auto" />
                </>
              ) : <Skeleton className="h-16" />}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>My Locations</CardTitle></CardHeader>
            <CardContent className="p-0">
              {locationsData?.data.map(l => (
                <div key={l.id} className="px-5 py-3 border-b border-border last:border-0">
                  <p className="text-sm font-medium text-foreground">{l.name}</p>
                  <p className="text-xs text-muted-foreground">{l.city}, {l.state}</p>
                  <p className="text-sm font-semibold text-emerald-400 mt-0.5">{fmt(l.monthSales)}/mo</p>
                </div>
              )) ?? <EmptyState title="No locations" />}
            </CardContent>
          </Card>
        </div>

        {/* Tasks */}
        <Card>
          <CardHeader>
            <CardTitle>My Tasks</CardTitle>
            <button onClick={() => setShowTicketForm(!showTicketForm)} className="text-xs px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors">
              + New Ticket
            </button>
          </CardHeader>
          {showTicketForm && (
            <div className="px-5 py-3 border-b border-border bg-muted/30 space-y-2">
              <input
                value={ticketTitle}
                onChange={e => setTicketTitle(e.target.value)}
                placeholder="Ticket subject…"
                className="w-full px-3 py-2 bg-muted border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <div className="flex gap-2">
                <button onClick={handleCreateTicket} className="text-xs px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg">Submit</button>
                <button onClick={() => setShowTicketForm(false)} className="text-xs px-3 py-1.5 border border-border rounded-lg text-muted-foreground hover:text-foreground">Cancel</button>
              </div>
            </div>
          )}
          <CardContent className="p-0">
            {tasksData?.data.slice(0, 6).map(task => (
              <div key={task.id} className="flex items-start gap-3 px-5 py-3 border-b border-border last:border-0">
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${task.priority === 'high' ? 'bg-red-400' : task.priority === 'medium' ? 'bg-amber-400' : 'bg-slate-400'}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{task.title}</p>
                  <p className="text-xs text-muted-foreground">Due: {task.dueDate}</p>
                </div>
                {task.status === 'pending' ? (
                  <button onClick={() => handleCompleteTask(task.id)} className="text-xs px-2.5 py-1 bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 rounded-lg hover:bg-emerald-500/25 transition-colors whitespace-nowrap">
                    Mark Done
                  </button>
                ) : (
                  <StatusBadge status={task.status} />
                )}
              </div>
            )) ?? <EmptyState title="No tasks assigned" />}
          </CardContent>
        </Card>

        {/* Announcements */}
        <Card>
          <CardHeader><CardTitle>Announcements</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {announcementsData?.data.slice(0, 3).map(a => (
              <div key={a.id} className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/15">
                <div className="flex items-start gap-2 mb-1">
                  <p className="text-sm font-semibold text-foreground flex-1">{a.title}</p>
                  <PriorityBadge priority={a.priority} />
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">{a.body}</p>
                <p className="text-xs text-muted-foreground/60 mt-1">{a.sentByName} · {a.sentAt}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ============================================================
// LOCATION MANAGER DASHBOARD
// ============================================================
export function LocationManagerDashboard() {
  const { user } = useAuth();
  const locationId = user?.locationIds?.[0] ?? 'l1';
  const franchiseId = user?.franchiseIds?.[0] ?? 'f1';

  const { data: locationsData } = useGetLocationsQuery({ franchiseId });
  const { data: tasksData } = useGetTasksQuery({});
  const { data: ticketsData } = useGetTicketsQuery({ franchiseId });
  const { data: announcementsData } = useGetAnnouncementsQuery();

  const myLocation = locationsData?.data.find(l => l.id === locationId);
  const myTasks = tasksData?.data ?? [];

  const [completeTask] = useCompleteTaskMutation();
  const [createTicket] = useCreateTicketMutation();
  const [checklist, setChecklist] = useState([
    { id: 'c1', text: 'Morning opening checklist complete', done: true },
    { id: 'c2', text: 'Temperature logs updated (refrigeration)', done: true },
    { id: 'c3', text: 'Staff safety briefing conducted', done: false },
    { id: 'c4', text: 'Daily sales reconciliation', done: false },
    { id: 'c5', text: 'Waste management log updated', done: false },
    { id: 'c6', text: 'End-of-day sanitization complete', done: false },
  ]);
  const [showTicketForm, setShowTicketForm] = useState(false);
  const [ticketTitle, setTicketTitle] = useState('');

  const toggleCheck = (id: string) => {
    setChecklist(prev => prev.map(c => c.id === id ? { ...c, done: !c.done } : c));
    toast.success('Checklist updated!');
  };

  const handleCompleteTask = async (id: string) => {
    try {
      await completeTask({ id }).unwrap();
      toast.success('Task marked complete!');
    } catch { toast.error('Failed to update task'); }
  };

  const handleCreateTicket = async () => {
    if (!ticketTitle.trim()) { toast.error('Please enter a subject'); return; }
    try {
      await createTicket({ title: ticketTitle, franchiseId, locationId, priority: 'medium' }).unwrap();
      toast.success('Ticket submitted to HQ!');
      setShowTicketForm(false);
      setTicketTitle('');
    } catch { toast.error('Failed to create ticket'); }
  };

  const donePct = Math.round(checklist.filter(c => c.done).length / checklist.length * 100);

  return (
    <div className="space-y-6">
      {/* Location banner */}
      {myLocation && (
        <div className="flex items-center gap-4 p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-xl">
          <div className="flex-1">
            <p className="font-bold text-foreground">{myLocation.name}</p>
            <p className="text-xs text-muted-foreground">{myLocation.city}, {myLocation.state} · Manager: {myLocation.manager}</p>
          </div>
          <StatusBadge status={myLocation.status} />
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="This Month's Sales" value={fmt(myLocation?.monthSales ?? 0)} change="↑ 5.1% vs last month" changeType="up" accent="blue" icon={<TrendingUp />} />
        <StatCard label="Checklist Done" value={`${checklist.filter(c => c.done).length}/${checklist.length}`} change={`${donePct}% today`} changeType={donePct === 100 ? 'up' : 'flat'} accent="emerald" icon={<CheckSquare />} />
        <StatCard label="Pending Tasks" value={myTasks.filter(t => t.status === 'pending').length} change="Action needed" changeType="flat" accent="amber" icon={<AlertTriangle />} />
        <StatCard label="Open Tickets" value={ticketsData?.data.filter(t => t.status !== 'resolved').length ?? 0} change="Awaiting response" changeType="flat" accent="red" icon={<Ticket />} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Daily checklist */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Checklist</CardTitle>
            <span className="text-xs text-muted-foreground">{new Date().toLocaleDateString()}</span>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <ProgressBar value={donePct} color={donePct === 100 ? 'emerald' : 'blue'} />
              <p className="text-xs text-muted-foreground mt-1">{checklist.filter(c => c.done).length} of {checklist.length} complete</p>
            </div>
            {checklist.map(item => (
              <button
                key={item.id}
                onClick={() => toggleCheck(item.id)}
                className="flex items-center gap-3 w-full py-2.5 border-b border-border last:border-0 hover:bg-muted/30 transition-colors text-left group"
              >
                <div className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 border-2 transition-colors ${item.done ? 'bg-emerald-500 border-emerald-500' : 'border-border group-hover:border-emerald-500/50'}`}>
                  {item.done && <span className="text-white text-xs font-bold">✓</span>}
                </div>
                <span className={`text-sm ${item.done ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                  {item.text}
                </span>
              </button>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-4">
          {/* My tasks */}
          <Card>
            <CardHeader>
              <CardTitle>My Tasks</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {myTasks.slice(0, 4).map(task => (
                <div key={task.id} className="flex items-start gap-3 px-5 py-3 border-b border-border last:border-0">
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${task.priority === 'high' ? 'bg-red-400' : 'bg-amber-400'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{task.title}</p>
                    <p className="text-xs text-muted-foreground">Due: {task.dueDate}</p>
                  </div>
                  {task.status === 'pending' ? (
                    <button onClick={() => handleCompleteTask(task.id)} className="text-xs px-2.5 py-1 bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 rounded-lg hover:bg-emerald-500/25 whitespace-nowrap">
                      Done
                    </button>
                  ) : <StatusBadge status={task.status} />}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Tickets */}
          <Card>
            <CardHeader>
              <CardTitle>My Tickets</CardTitle>
              <button onClick={() => setShowTicketForm(!showTicketForm)} className="text-xs px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors">
                + New
              </button>
            </CardHeader>
            {showTicketForm && (
              <div className="px-5 py-3 border-b border-border bg-muted/30 space-y-2">
                <input
                  value={ticketTitle}
                  onChange={e => setTicketTitle(e.target.value)}
                  placeholder="Describe the issue…"
                  className="w-full px-3 py-2 bg-muted border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <div className="flex gap-2">
                  <button onClick={handleCreateTicket} className="text-xs px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg">Submit</button>
                  <button onClick={() => setShowTicketForm(false)} className="text-xs px-3 py-1.5 border border-border rounded-lg text-muted-foreground hover:text-foreground">Cancel</button>
                </div>
              </div>
            )}
            <CardContent className="p-0">
              {ticketsData?.data.slice(0, 4).map(t => (
                <div key={t.id} className="flex items-start gap-3 px-5 py-3 border-b border-border last:border-0">
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${t.priority === 'high' ? 'bg-red-400' : 'bg-amber-400'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{t.title}</p>
                    <p className="text-xs text-muted-foreground">{t.createdAt}</p>
                  </div>
                  <StatusBadge status={t.status} />
                </div>
              )) ?? <EmptyState title="No tickets" />}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Announcements */}
      <Card>
        <CardHeader><CardTitle>Latest Announcements</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {announcementsData?.data.slice(0, 4).map(a => (
            <div key={a.id} className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/15">
              <div className="flex items-start gap-2 mb-1">
                <p className="text-sm font-semibold text-foreground flex-1">{a.title}</p>
                <PriorityBadge priority={a.priority} />
              </div>
              <p className="text-xs text-muted-foreground line-clamp-2">{a.body}</p>
              <p className="text-xs text-muted-foreground/60 mt-1">{a.sentByName} · {a.sentAt}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
