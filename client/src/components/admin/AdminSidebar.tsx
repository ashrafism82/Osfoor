import { Link, useLocation } from 'wouter';
import { 
  LayoutDashboard, 
  Users, 
  Newspaper, 
  Settings, 
  BarChart3,
  MessageSquare,
  FileText,
  Globe,
  Youtube,
  Tag,
  Navigation,
  Beaker,
  MapPin
} from 'lucide-react';
import { SiX } from 'react-icons/si';
import { useQuery } from '@tanstack/react-query';

const menuItems = [
  {
    title: 'نظرة عامة',
    icon: LayoutDashboard,
    path: '/admin',
    roles: ['manager', 'editor', 'ad_executive', 'social_media_specialist', 'support_specialist']
  },
  {
    title: 'إدارة المستخدمين',
    icon: Users,
    path: '/admin/users',
    roles: ['manager']
  },
  {
    title: 'إدارة الأخبار',
    icon: Newspaper,
    path: '/admin/news',
    roles: ['manager', 'editor']
  },
  {
    title: 'إدارة الفئات',
    icon: Tag,
    path: '/admin/categories',
    roles: ['manager', 'editor']
  },
  {
    title: 'إدارة البلدان',
    icon: MapPin,
    path: '/admin/countries',
    roles: ['manager', 'editor']
  },
  {
    title: 'إدارة القوائم',
    icon: Navigation,
    path: '/admin/navigation',
    roles: ['manager', 'editor']
  },
  {
    title: 'التجارب',
    icon: Beaker,
    path: '/admin/experiments',
    roles: ['manager', 'editor']
  },
  {
    title: 'إدارة مدونة المنتج',
    icon: FileText,
    path: '/admin/product-blog',
    roles: ['manager', 'editor']
  },
  {
    title: 'يوتيوب',
    icon: Youtube,
    path: '/admin/youtube',
    roles: ['manager', 'editor', 'social_media_specialist']
  },
  {
    title: 'اكس',
    icon: SiX,
    path: '/admin/twitter',
    roles: ['manager', 'editor', 'social_media_specialist']
  },
  {
    title: 'الرسائل',
    icon: MessageSquare,
    path: '/admin/contact-messages',
    roles: ['manager', 'editor', 'support_specialist']
  },
  {
    title: 'الإعلانات',
    icon: Globe,
    path: '/admin/ads-new',
    roles: ['manager', 'editor', 'ad_executive']
  },
  {
    title: 'التحليلات',
    icon: BarChart3,
    path: '/admin/analytics',
    roles: ['manager', 'editor', 'ad_executive', 'social_media_specialist']
  },
  {
    title: 'الإعدادات',
    icon: Settings,
    path: '/admin/settings',
    roles: ['manager']
  },
  {
    title: 'إدارة الصلاحيات',
    icon: Settings,
    path: '/admin/role-permissions',
    roles: ['manager']
  }
];

export function AdminSidebar() {
  const [location] = useLocation();

  // Get current admin user to check role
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

  const userRole = adminUser?.role || '';

  // Filter menu items based on user role
  const filteredMenuItems = menuItems.filter(item => 
    item.roles.includes(userRole)
  );

  return (
    <div className="w-64 bg-white border-l border-gray-200 h-full shadow-sm overflow-y-auto" dir="rtl">
      <div className="p-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">القائمة الرئيسية</h2>
        <nav className="space-y-2">
          {filteredMenuItems.map((item) => {
            const isActive = location === item.path;
            return (
              <Link key={item.path} href={item.path}>
                <div className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                  isActive 
                    ? 'bg-[#EC4E20]/10 text-[#EC4E20] border-r-2 border-[#EC4E20]' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}>
                  <item.icon className="h-5 w-5" />
                  <span className="font-medium">{item.title}</span>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}