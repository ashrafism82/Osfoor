import { Header } from "../Header";
import { Footer } from "../Footer";
import { AdminSidebar } from "./AdminSidebar";
import { useState } from "react";

interface AdminDashboardProps {
  children: React.ReactNode;
}

export function AdminDashboard({ children }: AdminDashboardProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900" dir="rtl">
      <Header />
      <AdminSidebar onToggle={setIsSidebarCollapsed} />
      <div 
        className={`${isSidebarCollapsed ? 'mr-16' : 'mr-64'} overflow-x-auto overflow-y-auto min-h-screen transition-all duration-300`}
      >
        <div className="p-8">
          {children}
        </div>
      </div>
      <Footer />
    </div>
  );
}