import { ReactNode } from 'react';
import { AdminProtectedRoute } from './AdminProtectedRoute';
import { AdminHeader } from './AdminHeader';
import { AdminSidebar } from './AdminSidebar';

interface AdminLayoutProps {
  children: ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <AdminProtectedRoute>
      <div className="min-h-screen bg-gray-50" dir="rtl">
        <AdminHeader />
        <div className="flex h-[calc(100vh-4rem)]">
          <AdminSidebar />
          <div className="flex-1 p-4 overflow-y-auto">
            {children}
          </div>
        </div>
      </div>
    </AdminProtectedRoute>
  );
}