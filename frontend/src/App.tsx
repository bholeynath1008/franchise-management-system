import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout, RoleGuard } from '@/components/layout/AppLayout';
import { LoginPage } from '@/features/auth/LoginPage';
import { DashboardPage } from '@/features/auth/DashboardPage';
import {
  FranchiseesPage, RoyaltiesPage, TasksPage, TicketsPage,
  SalesPage, LocationsPage, UsersPage, AnnouncementsPage,
  ActivityPage, AnalyticsPage, DocumentsPage,
} from '@/features/pages';
import { useAuth } from '@/features/auth/useAuth';

function NotFound() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center">
        <p className="text-6xl font-black text-muted-foreground/20 mb-4">404</p>
        <p className="text-lg font-semibold text-foreground mb-1">Page not found</p>
        <p className="text-sm text-muted-foreground">The page you're looking for doesn't exist.</p>
      </div>
    </div>
  );
}

export default function App() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />

        <Route path="/analytics" element={
          <RoleGuard roles={['super_admin', 'franchisor_staff']}>
            <AnalyticsPage />
          </RoleGuard>
        } />

        <Route path="/franchisees" element={
          <RoleGuard roles={['super_admin', 'franchisor_staff', 'franchisee_owner']}>
            <FranchiseesPage />
          </RoleGuard>
        } />

        <Route path="/locations" element={<LocationsPage />} />

        <Route path="/users" element={
          <RoleGuard roles={['super_admin']}>
            <UsersPage />
          </RoleGuard>
        } />

        <Route path="/royalties" element={
          <RoleGuard roles={['super_admin', 'franchisor_staff', 'franchisee_owner']}>
            <RoyaltiesPage />
          </RoleGuard>
        } />

        <Route path="/sales" element={<SalesPage />} />
        <Route path="/tasks" element={<TasksPage />} />
        <Route path="/tickets" element={<TicketsPage />} />
        <Route path="/announcements" element={<AnnouncementsPage />} />

        <Route path="/activity" element={
          <RoleGuard roles={['super_admin', 'franchisor_staff', 'franchisee_owner']}>
            <ActivityPage />
          </RoleGuard>
        } />

        <Route path="/documents" element={<DocumentsPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="*" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
    </Routes>
  );
}
