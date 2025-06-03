import { AdminSidebar } from "./AdminSidebar";

interface AdminDashboardProps {
  children: React.ReactNode;
}

export function AdminDashboard({ children }: AdminDashboardProps) {
  return (
    <div className="min-h-screen bg-gray-50 flex" dir="rtl">
      <AdminSidebar />
      <div className="flex-1 ml-64 overflow-x-auto">
        <div className="p-8 min-w-max">
          {children}
        </div>
      </div>
    </div>
  );
}