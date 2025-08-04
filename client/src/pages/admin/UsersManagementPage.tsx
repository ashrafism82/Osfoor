import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { AdminUsersManagement } from "../../components/admin/AdminUsersManagement";

export default function UsersManagementPage() {
  return (
    <AdminDashboard>
      <AdminUsersManagement />
    </AdminDashboard>
  );
}