import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState, useEffect } from "react";
import { Settings, Save, RotateCcw } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const rolePermissionSchema = z.object({
  role: z.enum(['editor', 'ad_executive', 'social_media_specialist', 'support_specialist']),
  permissions: z.record(z.object({
    read: z.boolean(),
    write: z.boolean()
  }))
});

type RolePermissionFormData = z.infer<typeof rolePermissionSchema>;

interface AdminTab {
  id: string;
  title: string;
  titleEn: string;
  path: string;
  description: string;
}

const adminTabs: AdminTab[] = [
  {
    id: 'overview',
    title: 'نظرة عامة',
    titleEn: 'Overview',
    path: '/admin',
    description: 'لوحة التحكم الرئيسية والإحصائيات العامة'
  },
  {
    id: 'news',
    title: 'إدارة الأخبار',
    titleEn: 'News Management',
    path: '/admin/news',
    description: 'إدارة المقالات والأخبار وتحريرها'
  },
  {
    id: 'categories',
    title: 'إدارة الفئات',
    titleEn: 'Categories Management',
    path: '/admin/categories',
    description: 'إدارة فئات الأخبار والمحتوى'
  },
  {
    id: 'countries',
    title: 'إدارة البلدان',
    titleEn: 'Countries Management',
    path: '/admin/countries',
    description: 'إدارة المحتوى الخاص بالبلدان'
  },
  {
    id: 'navigation',
    title: 'إدارة التنقل',
    titleEn: 'Navigation Management',
    path: '/admin/navigation',
    description: 'إدارة قوائم التنقل وهيكل الموقع'
  },
  {
    id: 'experiments',
    title: 'التجارب',
    titleEn: 'Experiments',
    path: '/admin/experiments',
    description: 'إدارة الميزات التجريبية والجديدة'
  },
  {
    id: 'product-blog',
    title: 'إدارة مدونة المنتج',
    titleEn: 'Product Blog Management',
    path: '/admin/product-blog',
    description: 'إدارة مقالات مدونة المنتج'
  },
  {
    id: 'youtube',
    title: 'يوتيوب',
    titleEn: 'YouTube',
    path: '/admin/youtube',
    description: 'إدارة محتوى اليوتيوب والقنوات'
  },
  {
    id: 'twitter',
    title: 'تويتر',
    titleEn: 'Twitter',
    path: '/admin/twitter',
    description: 'إدارة محتوى تويتر والحسابات'
  },
  {
    id: 'contact-messages',
    title: 'الرسائل',
    titleEn: 'Contact Messages',
    path: '/admin/contact-messages',
    description: 'إدارة رسائل الاتصال والاستفسارات'
  },
  {
    id: 'ads-new',
    title: 'الإعلانات',
    titleEn: 'Ads Management',
    path: '/admin/ads-new',
    description: 'إدارة الإعلانات والحملات الإعلانية'
  },
  {
    id: 'analytics',
    title: 'التحليلات',
    titleEn: 'Analytics',
    path: '/admin/analytics',
    description: 'تحليل البيانات والإحصائيات'
  }
];

const roleNames = {
  editor: { ar: 'محرر', en: 'Editor' },
  ad_executive: { ar: 'مدير إعلانات', en: 'Ad Executive' },
  social_media_specialist: { ar: 'أخصائي وسائل التواصل', en: 'Social Media Specialist' },
  support_specialist: { ar: 'أخصائي دعم', en: 'Support Specialist' }
};

export default function RolePermissionsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [selectedRole, setSelectedRole] = useState<string>('editor');

  const form = useForm<RolePermissionFormData>({
    resolver: zodResolver(rolePermissionSchema),
    defaultValues: {
      role: 'editor',
      permissions: {}
    }
  });

  // Fetch all role permissions
  const { data: allRolePermissions, isLoading, refetch } = useQuery({
    queryKey: ['/api/admin/role-permissions'],
    staleTime: 0,
    refetchOnWindowFocus: true
  });

  // Get permissions for the selected role
  const rolePermissions = allRolePermissions?.[selectedRole];

  // Update permissions mutation
  const updatePermissions = useMutation({
    mutationFn: async (data: RolePermissionFormData) => {
      return apiRequest(
        'PUT',
        `/api/admin/role-permissions/${data.role}`,
        { permissions: data.permissions }
      );
    },
    onSuccess: () => {
      toast({
        title: "تم التحديث بنجاح",
        description: "تم تحديث صلاحيات الدور بنجاح",
      });
      // Invalidate all role permissions queries
      queryClient.invalidateQueries({ queryKey: ['/api/admin/role-permissions'] });
      // Force refetch the current role's permissions
      refetch();
    },
    onError: (error) => {
      toast({
        title: "خطأ في التحديث",
        description: "فشل في تحديث صلاحيات الدور",
        variant: "destructive",
      });
    }
  });

  // Reset to default permissions
  const resetToDefault = useMutation({
    mutationFn: async (role: string) => {
      return apiRequest(
        'POST',
        `/api/admin/role-permissions/${role}/reset`
      );
    },
    onSuccess: () => {
      toast({
        title: "تم الإعادة بنجاح",
        description: "تم إعادة تعيين الصلاحيات إلى الإعدادات الافتراضية",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/role-permissions'] });
    }
  });

  const onSubmit = (data: RolePermissionFormData) => {
    updatePermissions.mutate(data);
  };

  const handleRoleChange = (role: string) => {
    setSelectedRole(role);
    form.setValue('role', role as any);
    // Reset form permissions to empty to show loading state
    form.setValue('permissions', {});
  };

  const handlePermissionChange = (tabId: string, permission: 'read' | 'write', checked: boolean) => {
    const currentPermissions = form.getValues('permissions') || {};
    const tabPermissions = currentPermissions[tabId] || { read: false, write: false };
    
    // If unchecking write, also uncheck read (write implies read)
    if (permission === 'read' && !checked) {
      tabPermissions.write = false;
    }
    // If checking write, also check read
    if (permission === 'write' && checked) {
      tabPermissions.read = true;
    }
    
    tabPermissions[permission] = checked;
    currentPermissions[tabId] = tabPermissions;
    form.setValue('permissions', currentPermissions);
  };

  // Initialize form when role permissions are loaded
  useEffect(() => {
    console.log('All role permissions:', allRolePermissions);
    console.log('Selected role permissions:', rolePermissions);
    
    if (rolePermissions) {
      console.log('Loading permissions for role:', selectedRole, rolePermissions);
      form.setValue('permissions', rolePermissions);
      // Force form to re-render with new values
      form.trigger();
    }
  }, [allRolePermissions, rolePermissions, selectedRole, form]);

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#EC4E20] mx-auto mb-4"></div>
            <p className="text-gray-600">جاري تحميل الصلاحيات...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Settings className="h-8 w-8 text-[#EC4E20]" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">إدارة صلاحيات الأدوار</h1>
            <p className="text-gray-600">تحكم في صلاحيات الوصول لكل دور إداري</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>تحديد الدور</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => resetToDefault.mutate(selectedRole)}
                disabled={resetToDefault.isPending}
              >
                <RotateCcw className="h-4 w-4 ml-2" />
                إعادة تعيين افتراضي
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedRole} onValueChange={handleRoleChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="اختر الدور" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(roleNames).map(([key, names]) => (
                  <SelectItem key={key} value={key}>
                    {names.ar} ({names.en})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>
                  صلاحيات الدور: {roleNames[selectedRole as keyof typeof roleNames]?.ar}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4">
                    {adminTabs.map((tab) => {
                      const permissions = form.watch('permissions')?.[tab.id] || { read: false, write: false };
                      
                      // Debug log current permissions
                      if (tab.id === 'news') {
                        console.log(`Current permissions for ${tab.id}:`, permissions);
                        console.log('All form permissions:', form.watch('permissions'));
                      }
                      
                      return (
                        <div key={tab.id} className="border rounded-lg p-4 bg-gray-50">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className="font-semibold text-gray-900 mb-1">
                                {tab.title}
                              </h3>
                              <p className="text-sm text-gray-600 mb-2">
                                {tab.description}
                              </p>
                              <code className="text-xs bg-gray-200 px-2 py-1 rounded">
                                {tab.path}
                              </code>
                            </div>
                            
                            <div className="flex gap-6 mr-4">
                              <div className="flex items-center space-x-2">
                                <Checkbox
                                  id={`${tab.id}-read`}
                                  checked={permissions.read}
                                  onCheckedChange={(checked) => 
                                    handlePermissionChange(tab.id, 'read', !!checked)
                                  }
                                />
                                <label
                                  htmlFor={`${tab.id}-read`}
                                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                >
                                  قراءة
                                </label>
                              </div>
                              
                              <div className="flex items-center space-x-2">
                                <Checkbox
                                  id={`${tab.id}-write`}
                                  checked={permissions.write}
                                  onCheckedChange={(checked) => 
                                    handlePermissionChange(tab.id, 'write', !!checked)
                                  }
                                />
                                <label
                                  htmlFor={`${tab.id}-write`}
                                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                >
                                  كتابة
                                </label>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-4">
              <Button
                type="submit"
                disabled={updatePermissions.isPending}
                className="bg-[#EC4E20] hover:bg-[#EC4E20]/90"
              >
                <Save className="h-4 w-4 ml-2" />
                {updatePermissions.isPending ? 'جاري الحفظ...' : 'حفظ الصلاحيات'}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </AdminLayout>
  );
}