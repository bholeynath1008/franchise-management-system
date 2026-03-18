import { useAppSelector, useAppDispatch } from '@/app/hooks';
import { selectCurrentUser, selectIsAuthenticated, clearCredentials, setCredentials } from './authSlice';
import { baseApi } from '@/app/baseApi';
import type { User } from '@/types';

export function useAuth() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  const login = (token: string, userData: User) => {
    dispatch(setCredentials({ token, user: userData }));
  };

  const logout = () => {
    dispatch(clearCredentials());
    dispatch(baseApi.util.resetApiState());
  };

  const isRole = (...roles: string[]) => !!user && roles.includes(user.role);
  const isHQ = () => isRole('super_admin', 'franchisor_staff');
  const isSuperAdmin = () => isRole('super_admin');
  const isOwner = () => isRole('franchisee_owner');
  const isManager = () => isRole('location_manager');

  const canAccessFranchise = (franchiseId: string) => {
    if (!user) return false;
    if (isHQ()) return true;
    return user.franchiseIds?.includes(franchiseId) ?? false;
  };

  const canAccessLocation = (locationId: string) => {
    if (!user) return false;
    if (isHQ()) return true;
    if (isOwner()) return user.locationIds?.includes(locationId) ?? false;
    return user.locationIds?.includes(locationId) ?? false;
  };

  return {
    user,
    isAuthenticated,
    login,
    logout,
    isRole,
    isHQ,
    isSuperAdmin,
    isOwner,
    isManager,
    canAccessFranchise,
    canAccessLocation,
  };
}
