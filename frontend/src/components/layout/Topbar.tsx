import { Bell, Sun, Moon, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { toggleTheme, selectTheme } from '@/features/theme/themeSlice';
import { useGetTicketsQuery, useGetTasksQuery } from '@/features/api';
import { useLocation } from 'react-router-dom';
import i18n from '@/i18n';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/analytics': 'Analytics & Leaderboard',
  '/franchisees': 'Franchisee Management',
  '/locations': 'Location Management',
  '/users': 'User Management',
  '/royalties': 'Royalty Management',
  '/sales': 'Sales Reports',
  '/tasks': 'Task Management',
  '/tickets': 'Support Tickets',
  '/announcements': 'Announcements',
  '/activity': 'Activity Log',
  '/documents': 'Documents',
};

export function Topbar() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const theme = useAppSelector(selectTheme);
  const location = useLocation();

  const { data: ticketsData } = useGetTicketsQuery({ status: 'open' });
  const { data: tasksData } = useGetTasksQuery({ status: 'pending' });
  const notifCount = (ticketsData?.summary?.open ?? 0) + Math.min(tasksData?.total ?? 0, 5);

  const title = PAGE_TITLES[location.pathname] ?? 'FranchiseForge HQ';

  const switchLang = () => {
    const next = i18n.language === 'en' ? 'es' : 'en';
    i18n.changeLanguage(next);
    localStorage.setItem('ff_lang', next);
  };

  return (
    <header className="h-14 bg-card border-b border-border flex items-center px-5 gap-3 flex-shrink-0">
      <h1 className="text-sm font-semibold text-foreground flex-1">{title}</h1>

      {/* Language switcher */}
      <button
        onClick={switchLang}
        title="Switch language"
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors border border-border"
      >
        <Globe size={13} />
        <span>{i18n.language === 'en' ? 'ES' : 'EN'}</span>
      </button>

      {/* Theme toggle */}
      <button
        onClick={() => dispatch(toggleTheme())}
        title="Toggle theme"
        className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors border border-border"
      >
        {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
      </button>

      {/* Notifications */}
      <button
        title={`${notifCount} notifications`}
        className="relative p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors border border-border"
      >
        <Bell size={15} />
        {notifCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center leading-none">
            {notifCount > 9 ? '9+' : notifCount}
          </span>
        )}
      </button>
    </header>
  );
}
