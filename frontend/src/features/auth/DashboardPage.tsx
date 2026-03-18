import { useAuth } from '@/features/auth/useAuth';
import { SuperAdminDashboard } from './SuperAdminDashboard';
import { FranchisorStaffDashboard, FranchiseeOwnerDashboard, LocationManagerDashboard } from './OtherDashboards';

export function DashboardPage() {
  const { user } = useAuth();
  if (!user) return null;
  if (user.role === 'super_admin') return <SuperAdminDashboard />;
  if (user.role === 'franchisor_staff') return <FranchisorStaffDashboard />;
  if (user.role === 'franchisee_owner') return <FranchiseeOwnerDashboard />;
  if (user.role === 'location_manager') return <LocationManagerDashboard />;
  return null;
}
