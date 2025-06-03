import { AdminSidebar } from "./AdminSidebar";

interface AdminDashboardProps {
  children: React.ReactNode;
}

export function AdminDashboard({ children }: AdminDashboardProps) {
  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <AdminSidebar />
      <div className="mr-64 overflow-x-auto overflow-y-auto min-h-screen">
        <div className="p-8">
          {children}
        </div>
      </div>
    </div>
  );
}