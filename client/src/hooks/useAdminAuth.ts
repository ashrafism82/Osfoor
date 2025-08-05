import { useQuery } from '@tanstack/react-query';

export interface AdminUser {
  id: number;
  fullName: string;
  email: string;
  role: string;
  profilePhotoUrl?: string;
  isActive: boolean;
  lastLogin?: string;
}

export function useAdminAuth() {
  const { data: adminUser, isLoading, error, refetch } = useQuery<AdminUser>({
    queryKey: ['/api/admin/me'],
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    adminUser,
    isLoading,
    isAuthenticated: !!adminUser,
    error,
    refetch,
  };
}