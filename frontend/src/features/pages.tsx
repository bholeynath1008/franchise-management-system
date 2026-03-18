import { useState } from 'react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { Search, Plus, RefreshCw, Check, Send } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend,
} from 'recharts';
import {
  Card, CardHeader, CardTitle, CardContent,
  StatCard, StatusBadge, PriorityBadge, EmptyState,
  TableSkeleton, ProgressBar,
} from '@/components/ui';
import {
  useGetFranchiseesQuery, useGetRoyaltiesQuery, useGetTasksQuery,
  useGetTicketsQuery, useGetSalesReportsQuery, useGetLocationsQuery,
  useGetUsersQuery, useGetAnnouncementsQuery, useGetActivityQuery,
  useMarkRoyaltyPaidMutation, useSendRoyaltyReminderMutation,
  useCompleteTaskMutation, useDeleteTaskMutation,
  useResolveTicketMutation, useAssignTicketMutation,
  useCreateTicketMutation,
  useApproveSalesReportMutation, useCreateAnnouncementMutation,
  useDeleteAnnouncementMutation, useDeactivateUserMutation,
} from '@/features/api';
import { useAuth } from '@/features/auth/useAuth';
import { fmt, labelStatus, relativeTime, roleLabel } from '@/lib/utils';

// ============================================================
// FRANCHISEES PAGE
// ============================================================
export function FranchiseesPage() {
  const { t } = useTranslation();
  const { isSuperAdmin } = useAuth();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const { data, isLoading } = useGetFranchiseesQuery({ search, status });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search franchisees…" className="w-full pl-9 pr-3 py-2 bg-muted border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-blue-500" />
        </div>
        <select value={status} onChange={e => setStatus(e.target.value)} className="px-3 py-2 bg-muted border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500">
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="warning">Warning</option>
          <option value="suspended">Suspended</option>
        </select>
        {isSuperAdmin() && (
          <button onClick={() => toast.info('New franchisee form — connect to backend')} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors">
            <Plus size={14} /> {t('franchisees.add')}
          </button>
        )}
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {['Franchisee', 'Owner', 'Plan', 'Locations', 'Compliance Score', 'Status', 'Joined', isSuperAdmin() ? 'Actions' : ''].filter(Boolean).map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={8}><TableSkeleton rows={6} cols={7} /></td></tr>
              ) : data?.data.map(f => (
                <tr key={f.id} className="data-table-row">
                  <td className="px-5 py-3 font-semibold text-foreground">{f.name}</td>
                  <td className="px-5 py-3 text-muted-foreground">{f.owner}</td>
                  <td className="px-5 py-3"><StatusBadge status={f.plan.toLowerCase()} /></td>
                  <td className="px-5 py-3 text-muted-foreground">{f.locationCount}</td>
                  <td className="px-5 py-3 w-40">
                    <div className="flex items-center gap-2">
                      <ProgressBar value={f.complianceScore} color="auto" />
                      <span className="text-xs text-muted-foreground min-w-[32px]">{f.complianceScore}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-3"><StatusBadge status={f.status} /></td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{f.joinDate}</td>
                  {isSuperAdmin() && (
                    <td className="px-5 py-3">
                      <button onClick={() => toast.info(`Edit ${f.name}`)} className="text-xs px-2.5 py-1 border border-border rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">Edit</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {!isLoading && !data?.data.length && <EmptyState title="No franchisees found" description="Adjust your search filters" />}
        </div>
      </Card>
    </div>
  );
}

// ============================================================
// ROYALTIES PAGE
// ============================================================
export function RoyaltiesPage() {
  const { t } = useTranslation();
  const { isHQ } = useAuth();
  const { data, isLoading } = useGetRoyaltiesQuery({});
  const [markPaid] = useMarkRoyaltyPaidMutation();
  const [sendReminder] = useSendRoyaltyReminderMutation();

  const handleMarkPaid = async (id: string) => {
    try { await markPaid(id).unwrap(); toast.success('Royalty marked as paid!'); }
    catch { toast.error('Failed to update'); }
  };
  const handleRemind = async (id: string, name: string) => {
    try { await sendReminder(id).unwrap(); toast.success(`Reminder sent to ${name}!`); }
    catch { toast.error('Failed to send reminder'); }
  };

  return (
    <div className="space-y-4">
      {data?.summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Due" value={fmt(data.summary.totalDue)} accent="blue" />
          <StatCard label="Collected" value={fmt(data.summary.totalPaid)} accent="emerald" />
          <StatCard label="Overdue" value={fmt(data.summary.totalOverdue)} accent="red" />
          <StatCard label="Collection Rate" value={data.summary.totalDue ? `${Math.round(data.summary.totalPaid / data.summary.totalDue * 100)}%` : '0%'} accent="amber" />
        </div>
      )}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {['Franchisee', 'Period', 'Amount Due', 'Amount Paid', 'Status', 'Due Date', 'Paid Date', isHQ() ? 'Actions' : ''].filter(Boolean).map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={8}><TableSkeleton rows={8} cols={7} /></td></tr>
              ) : data?.data.map(r => (
                <tr key={r.id} className="data-table-row">
                  <td className="px-5 py-3 font-semibold text-foreground">{r.franchiseName}</td>
                  <td className="px-5 py-3 text-muted-foreground">{r.period}</td>
                  <td className="px-5 py-3 font-medium">{fmt(r.amountDue)}</td>
                  <td className={`px-5 py-3 font-medium ${r.amountPaid === r.amountDue ? 'text-emerald-400' : r.amountPaid === 0 ? 'text-red-400' : 'text-amber-400'}`}>{fmt(r.amountPaid)}</td>
                  <td className="px-5 py-3"><StatusBadge status={r.status} /></td>
                  <td className={`px-5 py-3 text-xs ${r.status === 'overdue' ? 'text-red-400 font-medium' : 'text-muted-foreground'}`}>{r.dueDate}</td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{r.paidDate ?? '—'}</td>
                  {isHQ() && (
                    <td className="px-5 py-3">
                      <div className="flex gap-1.5">
                        {r.status === 'overdue' && <button onClick={() => handleRemind(r.id, r.franchiseName)} className="text-xs px-2.5 py-1 bg-amber-500/15 text-amber-400 border border-amber-500/20 rounded-lg hover:bg-amber-500/25 flex items-center gap-1"><Send size={11} /> Remind</button>}
                        {(r.status === 'overdue' || r.status === 'pending') && <button onClick={() => handleMarkPaid(r.id)} className="text-xs px-2.5 py-1 bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 rounded-lg hover:bg-emerald-500/25 flex items-center gap-1"><Check size={11} /> Paid</button>}
                        {r.status === 'paid' && <span className="text-xs text-muted-foreground">—</span>}
                      </div>
                    </td>
                  )}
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
// TASKS PAGE
// ============================================================
export function TasksPage() {
  const { isHQ } = useAuth();
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const { data, isLoading } = useGetTasksQuery({ status, priority });
  const [completeTask] = useCompleteTaskMutation();
  const [deleteTask] = useDeleteTaskMutation();

  const handleComplete = async (id: string) => {
    try { await completeTask({ id }).unwrap(); toast.success('Task completed!'); }
    catch { toast.error('Failed'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <select value={status} onChange={e => setStatus(e.target.value)} className="px-3 py-2 bg-muted border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500">
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <select value={priority} onChange={e => setPriority(e.target.value)} className="px-3 py-2 bg-muted border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500">
          <option value="">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        {isHQ() && (
          <button onClick={() => toast.info('New task form — connect to backend')} className="ml-auto flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors">
            <Plus size={14} /> New Task
          </button>
        )}
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {['Task', 'Assigned To', 'Priority', 'Status', 'Due Date', 'Actions'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={6}><TableSkeleton rows={8} cols={5} /></td></tr>
              ) : data?.data.map(task => (
                <tr key={task.id} className="data-table-row">
                  <td className="px-5 py-3">
                    <p className="font-medium text-foreground">{task.title}</p>
                    <p className="text-xs text-muted-foreground truncate max-w-xs">{task.description.slice(0, 70)}…</p>
                  </td>
                  <td className="px-5 py-3">
                    <span className="text-xs bg-muted border border-border rounded px-2 py-0.5 text-muted-foreground">
                      {task.assignedType === 'global' ? 'All Franchisees' : task.assignedToName}
                    </span>
                  </td>
                  <td className="px-5 py-3"><PriorityBadge priority={task.priority} /></td>
                  <td className="px-5 py-3"><StatusBadge status={task.status} /></td>
                  <td className={`px-5 py-3 text-xs ${new Date(task.dueDate) < new Date() && task.status !== 'completed' ? 'text-red-400 font-medium' : 'text-muted-foreground'}`}>{task.dueDate}</td>
                  <td className="px-5 py-3">
                    <div className="flex gap-1.5">
                      {task.status !== 'completed' && (
                        <button onClick={() => handleComplete(task.id)} className="text-xs px-2.5 py-1 bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 rounded-lg hover:bg-emerald-500/25 flex items-center gap-1">
                          <Check size={11} /> Done
                        </button>
                      )}
                      {isHQ() && task.status === 'completed' && (
                        <button onClick={() => { deleteTask(task.id); toast.success('Task deleted'); }} className="text-xs px-2.5 py-1 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg hover:bg-red-500/20">Delete</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!isLoading && !data?.data.length && <EmptyState title="No tasks found" />}
        </div>
      </Card>
    </div>
  );
}

// ============================================================
// TICKETS PAGE
// ============================================================
export function TicketsPage() {
  const { isHQ } = useAuth();
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPriority, setNewPriority] = useState('medium');
  const { data, isLoading } = useGetTicketsQuery({ status, priority });
  const [resolveTicket] = useResolveTicketMutation();
  const { user } = useAuth();
  const [createTicket] = useCreateTicketMutation();

  const handleResolve = async (id: string) => {
    try { await resolveTicket(id).unwrap(); toast.success('Ticket resolved!'); }
    catch { toast.error('Failed to resolve ticket'); }
  };

  const handleCreate = async () => {
    if (!newTitle.trim()) { toast.error('Please enter a subject'); return; }
    try {
      await createTicket({ title: newTitle, description: newDesc, priority: newPriority, franchiseId: user?.franchiseIds?.[0] ?? 'hq' }).unwrap();
      toast.success('Ticket created!');
      setShowForm(false); setNewTitle(''); setNewDesc('');
    } catch { toast.error('Failed to create ticket'); }
  };

  return (
    <div className="space-y-4">
      {data?.summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Open" value={data.summary.open} accent="red" />
          <StatCard label="In Progress" value={data.summary.in_progress} accent="blue" />
          <StatCard label="Resolved" value={data.summary.resolved} accent="emerald" />
          <StatCard label="High Priority" value={data.summary.high} accent="amber" />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <select value={status} onChange={e => setStatus(e.target.value)} className="px-3 py-2 bg-muted border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500">
          <option value="">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
        </select>
        <select value={priority} onChange={e => setPriority(e.target.value)} className="px-3 py-2 bg-muted border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500">
          <option value="">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <button onClick={() => setShowForm(!showForm)} className="ml-auto flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors">
          <Plus size={14} /> New Ticket
        </button>
      </div>

      {showForm && (
        <Card>
          <CardHeader><CardTitle>New Support Ticket</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Subject</label>
              <input value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Brief description of the issue" className="w-full px-3 py-2 bg-muted border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Priority</label>
              <select value={newPriority} onChange={e => setNewPriority(e.target.value)} className="px-3 py-2 bg-muted border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Description</label>
              <textarea value={newDesc} onChange={e => setNewDesc(e.target.value)} rows={3} placeholder="Please describe the issue in detail…" className="w-full px-3 py-2 bg-muted border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none" />
            </div>
            <div className="flex gap-2">
              <button onClick={handleCreate} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors">Submit Ticket</button>
              <button onClick={() => setShowForm(false)} className="px-4 py-2 border border-border rounded-lg text-sm text-muted-foreground hover:text-foreground transition-colors">Cancel</button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {['#', 'Title', 'Franchisee', 'Priority', 'Status', 'Created', 'Assigned To', 'Actions'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={8}><TableSkeleton rows={8} cols={7} /></td></tr>
              ) : data?.data.map(ticket => (
                <tr key={ticket.id} className="data-table-row">
                  <td className="px-5 py-3 text-xs text-muted-foreground font-mono">{ticket.id}</td>
                  <td className="px-5 py-3">
                    <p className="font-medium text-foreground">{ticket.title}</p>
                    <p className="text-xs text-muted-foreground truncate max-w-[240px]">{ticket.description.slice(0, 60)}…</p>
                  </td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{ticket.franchiseId}</td>
                  <td className="px-5 py-3"><PriorityBadge priority={ticket.priority} /></td>
                  <td className="px-5 py-3"><StatusBadge status={ticket.status} /></td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{ticket.createdAt}</td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{ticket.assignedToName ?? 'Unassigned'}</td>
                  <td className="px-5 py-3">
                    {ticket.status !== 'resolved' && ticket.status !== 'closed' ? (
                      <button onClick={() => handleResolve(ticket.id)} className="text-xs px-2.5 py-1 bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 rounded-lg hover:bg-emerald-500/25 flex items-center gap-1">
                        <Check size={11} /> Resolve
                      </button>
                    ) : (
                      <span className="text-xs text-muted-foreground">Closed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!isLoading && !data?.data.length && <EmptyState title="No tickets found" />}
        </div>
      </Card>
    </div>
  );
}

// ============================================================
// SALES PAGE
// ============================================================
export function SalesPage() {
  const { isHQ } = useAuth();
  const { data, isLoading } = useGetSalesReportsQuery({});
  const [approve] = useApproveSalesReportMutation();

  return (
    <div className="space-y-4">
      {data?.summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Gross Sales" value={fmt(data.summary.totalGross)} accent="blue" />
          <StatCard label="Total Net Sales" value={fmt(data.summary.totalNet)} accent="emerald" />
          <StatCard label="Total Royalty Due" value={fmt(data.summary.totalRoyalty)} accent="amber" />
          <StatCard label="Reports" value={data.summary.count} accent="purple" />
        </div>
      )}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {['Period', 'Location', 'Gross Sales', 'Net Sales', 'Royalty Due', 'Status', 'Submitted', isHQ() ? 'Actions' : ''].filter(Boolean).map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={8}><TableSkeleton rows={8} cols={7} /></td></tr>
              ) : data?.data.map(r => (
                <tr key={r.id} className="data-table-row">
                  <td className="px-5 py-3 font-semibold text-foreground">{r.month}</td>
                  <td className="px-5 py-3 text-muted-foreground text-xs">{r.locationId}</td>
                  <td className="px-5 py-3 font-medium">{fmt(r.grossSales)}</td>
                  <td className="px-5 py-3 font-medium">{fmt(r.netSales)}</td>
                  <td className="px-5 py-3 font-medium text-amber-400">{fmt(r.royaltyDue)}</td>
                  <td className="px-5 py-3"><StatusBadge status={r.status} /></td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{r.submittedAt ?? '—'}</td>
                  {isHQ() && (
                    <td className="px-5 py-3">
                      {r.status === 'submitted' && (
                        <button onClick={() => { approve(r.id); toast.success('Report approved!'); }} className="text-xs px-2.5 py-1 bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 rounded-lg hover:bg-emerald-500/25 flex items-center gap-1">
                          <Check size={11} /> Approve
                        </button>
                      )}
                    </td>
                  )}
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
// LOCATIONS PAGE
// ============================================================
export function LocationsPage() {
  const { data, isLoading } = useGetLocationsQuery({});
  return (
    <Card>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              {['Location', 'Franchise', 'City / State', 'Manager', 'Monthly Sales', 'Opened', 'Status'].map(h => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={7}><TableSkeleton rows={8} cols={6} /></td></tr>
            ) : data?.data.map(l => (
              <tr key={l.id} className="data-table-row">
                <td className="px-5 py-3 font-semibold text-foreground">{l.name}</td>
                <td className="px-5 py-3 text-muted-foreground text-xs">{l.franchiseName}</td>
                <td className="px-5 py-3 text-muted-foreground">{l.city}, {l.state}</td>
                <td className="px-5 py-3 text-muted-foreground">{l.manager}</td>
                <td className="px-5 py-3 font-semibold text-emerald-400">{fmt(l.monthSales)}</td>
                <td className="px-5 py-3 text-xs text-muted-foreground">{l.openedDate}</td>
                <td className="px-5 py-3"><StatusBadge status={l.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

// ============================================================
// USERS PAGE
// ============================================================
export function UsersPage() {
  const { data, isLoading } = useGetUsersQuery();
  const [deactivate] = useDeactivateUserMutation();
  const { user: currentUser } = useAuth();

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => toast.info('Invite user form — connect to backend')} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors">
          <Plus size={14} /> Invite User
        </button>
      </div>
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {['User', 'Email', 'Role', 'Franchise / Location', 'Status', 'Joined', 'Actions'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={7}><TableSkeleton rows={8} cols={6} /></td></tr>
              ) : data?.data.map((u: any) => (
                <tr key={u.id} className="data-table-row">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold bg-blue-500/20 text-blue-300`}>
                        {u.name.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()}
                      </div>
                      <span className="font-medium text-foreground">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground text-xs">{u.email}</td>
                  <td className="px-5 py-3"><StatusBadge status={u.role} /></td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{u.franchiseIds?.join(', ') ?? 'HQ'}</td>
                  <td className="px-5 py-3"><StatusBadge status={u.isActive ? 'active' : 'inactive'} /></td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{u.createdAt}</td>
                  <td className="px-5 py-3">
                    <div className="flex gap-1.5">
                      <button onClick={() => toast.info(`Edit ${u.name}`)} className="text-xs px-2.5 py-1 border border-border rounded-lg text-muted-foreground hover:text-foreground transition-colors">Edit</button>
                      {u.role !== 'super_admin' && u.id !== currentUser?.id && u.isActive && (
                        <button onClick={() => { deactivate(u.id); toast.success(`${u.name} deactivated`); }} className="text-xs px-2.5 py-1 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg hover:bg-red-500/20">Deactivate</button>
                      )}
                    </div>
                  </td>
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
// ANNOUNCEMENTS PAGE
// ============================================================
export function AnnouncementsPage() {
  const { isSuperAdmin, isHQ } = useAuth();
  const { data, isLoading } = useGetAnnouncementsQuery();
  const [createAnnouncement] = useCreateAnnouncementMutation();
  const [deleteAnnouncement] = useDeleteAnnouncementMutation();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [priority, setPriority] = useState('medium');

  const handleCreate = async () => {
    if (!title.trim() || !body.trim()) { toast.error('Title and body required'); return; }
    try {
      await createAnnouncement({ title, body, priority, audience: 'all' }).unwrap();
      toast.success('Announcement sent!');
      setShowForm(false); setTitle(''); setBody('');
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="space-y-4">
      {isHQ() && (
        <div className="flex justify-end">
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors">
            <Send size={14} /> Send Broadcast
          </button>
        </div>
      )}

      {showForm && (
        <Card>
          <CardHeader><CardTitle>New Announcement</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Title</label>
              <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Announcement title" className="w-full px-3 py-2 bg-muted border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Priority</label>
              <select value={priority} onChange={e => setPriority(e.target.value)} className="px-3 py-2 bg-muted border border-border rounded-lg text-sm text-foreground">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Message</label>
              <textarea value={body} onChange={e => setBody(e.target.value)} rows={4} placeholder="Full announcement message…" className="w-full px-3 py-2 bg-muted border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none" />
            </div>
            <div className="flex gap-2">
              <button onClick={handleCreate} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg flex items-center gap-2"><Send size={14} /> Send</button>
              <button onClick={() => setShowForm(false)} className="px-4 py-2 border border-border rounded-lg text-sm text-muted-foreground hover:text-foreground">Cancel</button>
            </div>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-32 bg-card border border-border rounded-xl animate-pulse" />)}</div>
      ) : (
        <div className="space-y-3">
          {data?.data.map(a => (
            <Card key={a.id}>
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      {a.pinned && <span className="text-xs bg-blue-500/15 text-blue-400 border border-blue-500/20 rounded px-1.5 py-0.5">📌 Pinned</span>}
                      <h3 className="font-semibold text-foreground">{a.title}</h3>
                      <PriorityBadge priority={a.priority} />
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-3">{a.body}</p>
                    <p className="text-xs text-muted-foreground/70">By {a.sentByName} · {a.sentAt} · Audience: {a.audience}</p>
                  </div>
                  {isSuperAdmin() && (
                    <button onClick={() => { deleteAnnouncement(a.id); toast.success('Announcement deleted'); }} className="text-xs text-red-400 hover:text-red-300 px-2 py-1 hover:bg-red-500/10 rounded transition-colors flex-shrink-0">Delete</button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================
// ACTIVITY LOG PAGE
// ============================================================
export function ActivityPage() {
  const { data, isLoading, refetch } = useGetActivityQuery({});

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => refetch()} className="flex items-center gap-2 px-3 py-2 border border-border rounded-lg text-sm text-muted-foreground hover:text-foreground transition-colors">
          <RefreshCw size={13} /> Refresh
        </button>
      </div>
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <TableSkeleton rows={10} cols={4} />
          ) : data?.data.map(a => (
            <div key={a.id} className="flex items-start gap-4 px-5 py-3.5 border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
              <div className="w-8 h-8 rounded-full bg-blue-500/15 flex items-center justify-center flex-shrink-0">
                <span className="text-xs">📋</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">{a.action}</p>
                <p className="text-xs text-muted-foreground">
                  <span className="font-medium text-foreground/80">{a.actor}</span> · {a.target}
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-xs text-muted-foreground">{relativeTime(a.timestamp)}</p>
                <span className="text-[10px] bg-muted border border-border rounded px-1.5 py-0.5 text-muted-foreground uppercase tracking-wide">{a.entityType}</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================
// ANALYTICS PAGE
// ============================================================
export function AnalyticsPage() {
  const { data: franchiseesData } = useGetFranchiseesQuery({});
  const MONTHS = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'];
  const salesTrend = MONTHS.map((m, i) => ({
    month: m,
    'Pizza Palace': [136000, 140200, 145800, 150100, 154200, 160100][i],
    'Burger Barn': [98000, 105400, 110200, 115800, 118400, 122000][i],
    'Taco Time': [109000, 112100, 115800, 118200, 122100, 126400][i],
  }));

  const complianceData = franchiseesData?.data.map(f => ({
    name: f.name.split(' ')[0],
    score: f.complianceScore,
    fill: f.complianceScore >= 80 ? '#10b981' : f.complianceScore >= 60 ? '#f59e0b' : '#ef4444',
  })) ?? [];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle>Sales Trend by Franchise (Last 6 Months)</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={salesTrend} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} formatter={(v: number) => [fmt(v)]} />
                <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
                <Line type="monotone" dataKey="Pizza Palace" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="Burger Barn" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="Taco Time" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Compliance Scores — All Franchisees</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={complianceData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} formatter={(v: number) => [`${v}%`, 'Compliance']} />
                <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                  {complianceData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Need Cell import for recharts
import { Cell } from 'recharts';

// ============================================================
// DOCUMENTS PAGE
// ============================================================
export function DocumentsPage() {
  const docs = [
    { name: 'Franchise Agreement 2025.pdf', type: 'Agreement', date: '2025-01-15', size: '2.4 MB' },
    { name: 'Operations Manual v8.2.pdf', type: 'Manual', date: '2025-03-01', size: '18.7 MB' },
    { name: 'Brand Standards Guide v3.0.pdf', type: 'Brand', date: '2025-02-20', size: '5.1 MB' },
    { name: 'Food Safety Protocol 2025.pdf', type: 'Compliance', date: '2025-04-10', size: '1.8 MB' },
    { name: 'Employee Handbook 2025.pdf', type: 'HR', date: '2025-01-30', size: '3.2 MB' },
    { name: 'Royalty Rate Schedule Q2 2025.pdf', type: 'Finance', date: '2025-04-01', size: '0.4 MB' },
    { name: 'Summer LTO Assets Pack.zip', type: 'Marketing', date: '2025-04-25', size: '45.2 MB' },
    { name: 'Vendor Approved List 2025.pdf', type: 'Operations', date: '2025-04-05', size: '1.1 MB' },
  ];

  const [uploading, setUploading] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);

  const simulateUpload = () => {
    setUploading(true);
    setUploadPct(0);
    const iv = setInterval(() => {
      setUploadPct(p => {
        if (p >= 100) { clearInterval(iv); setUploading(false); toast.success('File uploaded successfully!'); return 0; }
        return p + Math.random() * 20;
      });
    }, 300);
  };

  return (
    <div className="space-y-4">
      <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-blue-500/40 hover:bg-blue-500/3 transition-colors cursor-pointer" onClick={simulateUpload}>
        <p className="text-2xl mb-2">📎</p>
        <p className="text-sm font-medium text-foreground">Click to upload a document</p>
        <p className="text-xs text-muted-foreground mt-1">PDF, DOCX, XLSX — max 50MB</p>
        {uploading && (
          <div className="mt-4 max-w-xs mx-auto">
            <ProgressBar value={uploadPct} />
            <p className="text-xs text-blue-400 mt-1">Uploading… {Math.round(uploadPct)}%</p>
          </div>
        )}
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {['Document', 'Type', 'Date', 'Size', 'Actions'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {docs.map(doc => (
                <tr key={doc.name} className="data-table-row">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="text-base">📄</span>
                      <span className="font-medium text-foreground">{doc.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3"><span className="text-xs bg-muted border border-border rounded px-2 py-0.5 text-muted-foreground">{doc.type}</span></td>
                  <td className="px-5 py-3 text-muted-foreground text-xs">{doc.date}</td>
                  <td className="px-5 py-3 text-muted-foreground text-xs">{doc.size}</td>
                  <td className="px-5 py-3">
                    <button onClick={() => toast.info(`Downloading ${doc.name}…`)} className="text-xs px-2.5 py-1 border border-border rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">⬇ Download</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
