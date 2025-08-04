import { useState } from 'react';
import { Plus, Edit, Trash2, Search, Filter, UserCheck, UserX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { insertAdminUserSchema, type AdminUser, type InsertAdminUser } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';
import { z } from 'zod';

// Role permissions mapping
const ROLE_PERMISSIONS = {
  manager: {
    nameAr: 'مدير',
    description: 'وصول كامل لجميع أقسام الإدارة',
    canAccess: ['users', 'news', 'categories', 'navigation', 'blog', 'experiments', 'youtube', 'twitter', 'messages', 'ads', 'analytics', 'settings']
  },
  editor: {
    nameAr: 'محرر',
    description: 'وصول لإدارة المحتوى والأخبار',
    canAccess: ['news', 'categories', 'navigation', 'blog', 'experiments', 'youtube', 'twitter', 'messages', 'ads', 'analytics']
  },
  ad_executive: {
    nameAr: 'مسؤول إعلانات',
    description: 'وصول لإدارة الإعلانات والتحليلات فقط',
    canAccess: ['ads', 'analytics']
  },
  social_media_specialist: {
    nameAr: 'أخصائي وسائل التواصل',
    description: 'وصول للتحليلات فقط',
    canAccess: ['analytics']
  },
  support_specialist: {
    nameAr: 'أخصائي دعم',
    description: 'وصول لرسائل التواصل فقط',
    canAccess: ['messages']
  }
};

const adminUserFormSchema = insertAdminUserSchema.extend({
  password: z.string().min(6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "كلمة المرور وتأكيدها غير متطابقتين",
  path: ["confirmPassword"],
});

type AdminUserFormData = z.infer<typeof adminUserFormSchema>;

export function AdminUsersManagement() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch admin users
  const { data: adminUsers = [], isLoading } = useQuery({
    queryKey: ['/api/admin/users'],
    queryFn: async () => {
      const response = await fetch('/api/admin/users');
      if (!response.ok) throw new Error('Failed to fetch admin users');
      return response.json() as Promise<AdminUser[]>;
    }
  });

  // Create admin user mutation
  const createUserMutation = useMutation({
    mutationFn: async (userData: InsertAdminUser) => {
      return apiRequest('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify(userData)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      setIsCreateDialogOpen(false);
      toast({ title: 'تم إنشاء المستخدم بنجاح' });
    },
    onError: (error: any) => {
      toast({ 
        title: 'خطأ', 
        description: error.message || 'فشل في إنشاء المستخدم',
        variant: 'destructive'
      });
    }
  });

  // Update admin user mutation
  const updateUserMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: Partial<InsertAdminUser> }) => {
      return apiRequest(`/api/admin/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      setEditingUser(null);
      toast({ title: 'تم تحديث المستخدم بنجاح' });
    },
    onError: (error: any) => {
      toast({ 
        title: 'خطأ', 
        description: error.message || 'فشل في تحديث المستخدم',
        variant: 'destructive'
      });
    }
  });

  // Delete admin user mutation
  const deleteUserMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest(`/api/admin/users/${id}`, {
        method: 'DELETE'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({ title: 'تم حذف المستخدم بنجاح' });
    },
    onError: (error: any) => {
      toast({ 
        title: 'خطأ', 
        description: error.message || 'فشل في حذف المستخدم',
        variant: 'destructive'
      });
    }
  });

  // Form for creating/editing users
  const form = useForm<AdminUserFormData>({
    resolver: zodResolver(adminUserFormSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'editor',
      gender: 'male',
      isActive: true
    }
  });

  // Filter users based on search and filters
  const filteredUsers = adminUsers.filter(user => {
    const matchesSearch = user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && user.isActive) ||
                         (statusFilter === 'inactive' && !user.isActive);
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleCreateUser = (data: AdminUserFormData) => {
    const { confirmPassword, ...userData } = data;
    createUserMutation.mutate(userData);
  };

  const handleEditUser = (user: AdminUser) => {
    setEditingUser(user);
    form.reset({
      fullName: user.fullName,
      email: user.email,
      password: '',
      confirmPassword: '',
      role: user.role as any,
      gender: user.gender as any,
      isActive: user.isActive
    });
  };

  const handleUpdateUser = (data: AdminUserFormData) => {
    if (!editingUser) return;
    
    const { confirmPassword, ...updates } = data;
    // Only include password if it was actually changed
    if (!updates.password) {
      delete updates.password;
    }
    
    updateUserMutation.mutate({ id: editingUser.id, updates });
  };

  const handleDeleteUser = (user: AdminUser) => {
    if (window.confirm(`هل أنت متأكد من حذف المستخدم "${user.fullName}"؟`)) {
      deleteUserMutation.mutate(user.id);
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'manager': return 'bg-red-100 text-red-800';
      case 'editor': return 'bg-blue-100 text-blue-800';
      case 'ad_executive': return 'bg-green-100 text-green-800';
      case 'social_media_specialist': return 'bg-purple-100 text-purple-800';
      case 'support_specialist': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">إدارة المستخدمين الإداريين</h1>
        
        <Dialog open={isCreateDialogOpen || !!editingUser} onOpenChange={(open) => {
          if (!open) {
            setIsCreateDialogOpen(false);
            setEditingUser(null);
            form.reset();
          }
        }}>
          <DialogTrigger asChild>
            <Button onClick={() => setIsCreateDialogOpen(true)} className="bg-[#EC4E20] hover:bg-[#d63c15]">
              <Plus className="h-4 w-4 ml-2" />
              إضافة مستخدم جديد
            </Button>
          </DialogTrigger>
          
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingUser ? 'تعديل المستخدم' : 'إضافة مستخدم جديد'}
              </DialogTitle>
            </DialogHeader>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(editingUser ? handleUpdateUser : handleCreateUser)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الاسم الكامل</FormLabel>
                      <FormControl>
                        <Input placeholder="أدخل الاسم الكامل" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>البريد الإلكتروني</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="example@osfoor.news" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        كلمة المرور {editingUser && '(اتركها فارغة للاحتفاظ بالحالية)'}
                      </FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="كلمة المرور" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>تأكيد كلمة المرور</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="تأكيد كلمة المرور" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الدور الوظيفي</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر الدور" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.entries(ROLE_PERMISSIONS).map(([role, info]) => (
                            <SelectItem key={role} value={role}>
                              {info.nameAr}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الجنس</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر الجنس" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="male">ذكر</SelectItem>
                          <SelectItem value="female">أنثى</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="flex justify-end space-x-2 space-x-reverse pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsCreateDialogOpen(false);
                      setEditingUser(null);
                      form.reset();
                    }}
                  >
                    إلغاء
                  </Button>
                  <Button 
                    type="submit" 
                    className="bg-[#EC4E20] hover:bg-[#d63c15]"
                    disabled={createUserMutation.isPending || updateUserMutation.isPending}
                  >
                    {editingUser ? 'تحديث' : 'إنشاء'}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center space-x-2 space-x-reverse">
            <Search className="h-4 w-4 text-gray-400" />
            <Input
              placeholder="البحث بالاسم أو البريد الإلكتروني..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64"
            />
          </div>
          
          <div className="flex items-center space-x-2 space-x-reverse">
            <Filter className="h-4 w-4 text-gray-400" />
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="فلترة بالدور" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الأدوار</SelectItem>
                {Object.entries(ROLE_PERMISSIONS).map(([role, info]) => (
                  <SelectItem key={role} value={role}>
                    {info.nameAr}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-center space-x-2 space-x-reverse">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                <SelectItem value="active">نشط</SelectItem>
                <SelectItem value="inactive">غير نشط</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600">المستخدم</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600">البريد الإلكتروني</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600">الدور</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600">الحالة</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600">آخر دخول</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-r from-[#EC4E20] to-[#FF9505] flex items-center justify-center text-white text-sm font-semibold">
                        {user.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      <div className="mr-3">
                        <div className="text-sm font-medium text-gray-900">{user.fullName}</div>
                        <div className="text-sm text-gray-500">
                          {user.gender === 'male' ? 'ذكر' : 'أنثى'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{user.email}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleBadgeColor(user.role)}`}>
                      {ROLE_PERMISSIONS[user.role as keyof typeof ROLE_PERMISSIONS]?.nameAr || user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      {user.isActive ? (
                        <UserCheck className="h-4 w-4 text-green-500 ml-1" />
                      ) : (
                        <UserX className="h-4 w-4 text-red-500 ml-1" />
                      )}
                      <span className={`text-sm ${user.isActive ? 'text-green-600' : 'text-red-600'}`}>
                        {user.isActive ? 'نشط' : 'غير نشط'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString('ar-SA') : 'لم يسجل دخول بعد'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditUser(user)}
                        className="p-2"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteUser(user)}
                        className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredUsers.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-500">لا توجد مستخدمون مطابقون للبحث</div>
          </div>
        )}
      </div>

      {/* Role Information */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">الأدوار والصلاحيات</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(ROLE_PERMISSIONS).map(([role, info]) => (
            <div key={role} className="border rounded-lg p-4">
              <div className="flex items-center mb-2">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleBadgeColor(role)}`}>
                  {info.nameAr}
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-2">{info.description}</p>
              <p className="text-xs text-gray-500">
                الوصول إلى: {info.canAccess.length} قسم
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}