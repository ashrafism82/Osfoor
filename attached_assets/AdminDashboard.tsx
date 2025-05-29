import React from 'react';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';
interface AdminDashboardProps {
  children: React.ReactNode;
}
export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  children
}) => {
  return <div className="min-h-screen bg-gray-100" dir="rtl">
      <AdminSidebar />
      <div className="pr-64">
        <AdminHeader />
        <main className="p-8">{children}</main>
      </div>
    </div>;
};