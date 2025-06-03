import { 
  LayoutDashboard, 
  Users, 
  Newspaper, 
  Folder, 
  Settings, 
  BarChart3, 
  Globe,
  MonitorSpeaker,
  Youtube,
  Twitter,
  Sliders
} from 'lucide-react';

export function AdminSidebar() {
  const menuItems = [
    {
      icon: LayoutDashboard,
      label: 'الرئيسية',
      path: '/admin'
    },
    {
      icon: Users,
      label: 'المستخدمون',
      path: '/admin/users'
    },
    {
      icon: Newspaper,
      label: 'الأخبار',
      path: '/admin/news'
    },
    {
      icon: Sliders,
      label: 'إعدادات الأخبار',
      path: '/admin/news-settings'
    },
    {
      icon: Youtube,
      label: 'اليوتيوب',
      path: '/admin/youtube'
    },
    {
      icon: Twitter,
      label: 'تويتر',
      path: '/admin/twitter'
    },
    {
      icon: Folder,
      label: 'الفئات',
      path: '/admin/categories'
    },
    {
      icon: Globe,
      label: 'الدول',
      path: '/admin/countries'
    },
    {
      icon: MonitorSpeaker,
      label: 'إدارة الإعلانات',
      path: '/admin/ads'
    },
    {
      icon: BarChart3,
      label: 'التحليلات',
      path: '/admin/analytics'
    },
    {
      icon: Settings,
      label: 'الإعدادات',
      path: '/admin/settings'
    }
  ];

  return (
    <aside className="fixed top-0 right-0 h-full w-64 bg-white shadow-lg z-50">
      <div className="p-6">
        <img src="/osfoor.png" alt="عصفور" className="h-8 mx-auto" />
      </div>
      <nav className="mt-6">
        {menuItems.map((item) => (
          <a
            key={item.path}
            href={item.path}
            className="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-50 hover:text-[#EC4E20] transition-colors"
          >
            <item.icon className="h-5 w-5 ml-3" />
            <span>{item.label}</span>
          </a>
        ))}
      </nav>
    </aside>
  );
}