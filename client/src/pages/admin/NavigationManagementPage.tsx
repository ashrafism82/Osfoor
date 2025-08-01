import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { PagesManagement } from "../../components/NavigationManagement";

export function NavigationManagementPage() {
  return (
    <AdminDashboard>
      <PagesManagement />
    </AdminDashboard>
  );
}