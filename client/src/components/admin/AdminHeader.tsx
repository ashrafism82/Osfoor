import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { User, LogOut, Settings } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';

export function AdminHeader() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get current admin user
  const { data: adminUser } = useQuery<{
    id: number;
    fullName: string;
    email: string;
    role: string;
    profilePhotoUrl?: string;
    isActive: boolean;
    lastLogin?: string;
  }>({
    queryKey: ['/api/admin/me'],
  });

  const signOutMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/admin/logout', {
        method: 'POST',
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error('فشل في تسجيل الخروج');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.clear();
      toast({
        title: 'تم تسجيل الخروج',
        description: 'تم تسجيل الخروج بنجاح',
      });
      setLocation('/admin/login');
    },
    onError: (error: any) => {
      toast({
        title: 'خطأ في تسجيل الخروج',
        description: error.message || 'حدث خطأ أثناء تسجيل الخروج',
        variant: 'destructive',
      });
    },
  });

  const handleSignOut = () => {
    signOutMutation.mutate();
  };

  const handleProfile = () => {
    setLocation('/admin/profile');
  };

  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4" dir="rtl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-r from-[#EC4E20] to-[#FF9505] rounded-full flex items-center justify-center overflow-hidden">
            <img 
              src="/attached_assets/favicon_osfoor.png" 
              alt="عصفور" 
              className="w-6 h-6 object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.parentElement!.innerHTML = '<span class="text-white font-bold text-lg">ع</span>';
              }}
            />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">لوحة إدارة عصفور</h1>
            <p className="text-sm text-gray-600">منصة تجميع الأخبار العربية</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {adminUser && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>{adminUser.fullName}</span>
              <span className="px-2 py-1 bg-[#EC4E20]/10 text-[#EC4E20] rounded-full text-xs font-medium capitalize">
                {adminUser.role === 'manager' ? 'مدير' : adminUser.role}
              </span>
            </div>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>الحساب</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={handleProfile} className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                <span>الملف الشخصي</span>
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={handleSignOut} 
                className="flex items-center gap-2 text-red-600 hover:text-red-700"
                disabled={signOutMutation.isPending}
              >
                <LogOut className="h-4 w-4" />
                <span>{signOutMutation.isPending ? 'جاري تسجيل الخروج...' : 'تسجيل الخروج'}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}