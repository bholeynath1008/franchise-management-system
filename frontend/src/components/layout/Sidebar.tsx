import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, BarChart3, Building2, MapPin, Users, DollarSign,
  FileText, CheckSquare, Ticket, Megaphone, Activity, FolderOpen, LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/features/auth/useAuth';
import { Avatar } from '@/components/ui';
import type { UserRole } from '@/types';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  badge?: number;
  roles: UserRole[];
}

interface NavSection {
  label: string;
  items: NavItem[];
}

function getNavSections(t: (k: string) => string): NavSection[] {
  return [
    {
      label: 'Overview',
      items: [
        { label: t('nav.dashboard'), path: '/dashboard', icon: <LayoutDashboard size={16} />, roles: ['super_admin', 'franchisor_staff', 'franchisee_owner', 'location_manager'] },
        { label: t('nav.analytics'), path: '/analytics', icon: <BarChart3 size={16} />, roles: ['super_admin', 'franchisor_staff'] },
        { label: t('nav.announcements'), path: '/announcements', icon: <Megaphone size={16} />, roles: ['super_admin', 'franchisor_staff', 'franchisee_owner', 'location_manager'] },
      ],
    },
    {
      label: 'Management',
      items: [
        { label: t('nav.franchisees'), path: '/franchisees', icon: <Building2 size={16} />, roles: ['super_admin', 'franchisor_staff', 'franchisee_owner'] },
        { label: t('nav.locations'), path: '/locations', icon: <MapPin size={16} />, roles: ['super_admin', 'franchisor_staff', 'franchisee_owner', 'location_manager'] },
        { label: t('nav.users'), path: '/users', icon: <Users size={16} />, roles: ['super_admin'] },
      ],
    },
    {
      label: 'Finance',
      items: [
        { label: t('nav.royalties'), path: '/royalties', icon: <DollarSign size={16} />, roles: ['super_admin', 'franchisor_staff', 'franchisee_owner'] },
        { label: t('nav.sales'), path: '/sales', icon: <FileText size={16} />, roles: ['super_admin', 'franchisor_staff', 'franchisee_owner', 'location_manager'] },
      ],
    },
    {
      label: 'Operations',
      items: [
        { label: t('nav.tasks'), path: '/tasks', icon: <CheckSquare size={16} />, roles: ['super_admin', 'franchisor_staff', 'franchisee_owner', 'location_manager'] },
        { label: t('nav.tickets'), path: '/tickets', icon: <Ticket size={16} />, roles: ['super_admin', 'franchisor_staff', 'franchisee_owner', 'location_manager'] },
        { label: t('nav.activity'), path: '/activity', icon: <Activity size={16} />, roles: ['super_admin', 'franchisor_staff', 'franchisee_owner'] },
        { label: t('nav.documents'), path: '/documents', icon: <FolderOpen size={16} />, roles: ['super_admin', 'franchisor_staff', 'franchisee_owner', 'location_manager'] },
      ],
    },
  ];
}

export function Sidebar() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return null;

  const sections = getNavSections(t);

  return (
    <aside className="w-60 flex-shrink-0 bg-card border-r border-border flex flex-col h-screen overflow-y-auto">
      {/* Brand */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            FF
          </div>
          <div>
            <p className="text-sm font-bold text-foreground leading-tight">FranchiseForge</p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest">HQ Platform</p>
          </div>
        </div>
      </div>

      {/* User info */}
      <div className="p-3 border-b border-border">
        <div className="flex items-center gap-2.5 px-1">
          <Avatar name={user.name} color={user.avatarColor} size="md" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">{user.name}</p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide truncate">
              {user.role === 'super_admin' ? 'Super Admin' :
               user.role === 'franchisor_staff' ? 'HQ Staff' :
               user.role === 'franchisee_owner' ? 'Franchisee Owner' : 'Location Manager'}
            </p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
        {sections.map(section => {
          const visibleItems = section.items.filter(item => item.roles.includes(user.role));
          if (visibleItems.length === 0) return null;
          return (
            <div key={section.label} className="mb-3">
              <p className="px-3 py-1.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">
                {section.label}
              </p>
              {visibleItems.map(item => {
                const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
                return (
                  <button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    className={cn(
                      'sidebar-nav-item w-full text-left',
                      isActive && 'active'
                    )}
                  >
                    <span className="flex-shrink-0 opacity-70">{item.icon}</span>
                    <span className="flex-1">{item.label}</span>
                    {item.badge && item.badge > 0 && (
                      <span className="ml-auto bg-red-500 text-white rounded-full text-[10px] font-bold px-1.5 py-0.5 leading-none">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Sign out */}
      <div className="p-2 border-t border-border">
        <button
          onClick={logout}
          className="sidebar-nav-item w-full text-left text-red-400 hover:text-red-300 hover:bg-red-500/10"
        >
          <LogOut size={16} className="opacity-70" />
          <span>{t('nav.signOut')}</span>
        </button>
      </div>
    </aside>
  );
}
