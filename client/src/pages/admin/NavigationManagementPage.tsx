import { AdminLayout } from "@/components/admin/AdminLayout";
import { PagesManagement } from "../../components/NavigationManagement";

export function NavigationManagementPage() {
  return (
    <AdminLayout>
      <PagesManagement />
    </AdminLayout>
  );
}