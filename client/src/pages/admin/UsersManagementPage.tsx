import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminUsersManagement } from "../../components/admin/AdminUsersManagement";

export default function UsersManagementPage() {
  return (
    <AdminLayout>
      <AdminUsersManagement />
    </AdminLayout>
  );
}