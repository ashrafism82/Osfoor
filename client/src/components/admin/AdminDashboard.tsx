import { AdminSidebar } from "./AdminSidebar";
import { useState } from "react";

interface AdminDashboardProps {
  children: React.ReactNode;
}

export function AdminDashboard({ children }: AdminDashboardProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <AdminSidebar onToggle={setIsSidebarCollapsed} />
      <div 
        className={`${isSidebarCollapsed ? 'mr-16' : 'mr-64'} overflow-x-auto overflow-y-auto min-h-screen transition-all duration-300`}
      >
        <div className="p-8">
          {children}
        </div>
      </div>
    </div>
  );
}