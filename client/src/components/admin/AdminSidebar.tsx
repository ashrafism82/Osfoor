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
  Sliders,
  Menu,
  X,
  MessageSquare,
  FileText,
  Beaker,
  Navigation,
  FolderOpen
} from 'lucide-react';
import { useState } from 'react';
import { useLocation } from 'wouter';

interface AdminSidebarProps {
  onToggle?: (isCollapsed: boolean) => void;
}

export function AdminSidebar({ onToggle }: AdminSidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [location] = useLocation();

  const handleToggle = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    onToggle?.(newState);
  };

  // Function to check if a path is active
  const isActivePath = (path: string) => {
    if (path === '/admin') {
      return location === '/admin';
    }
    return location.startsWith(path);
  };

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
      label: 'إدارة الأخبار',
      path: '/admin/news'
    },
    {
      icon: FolderOpen,
      label: 'إدارة التصنيفات',
      path: '/admin/categories'
    },
    {
      icon: Navigation,
      label: 'إدارة القوائم',
      path: '/admin/navigation'
    },
    {
      icon: FileText,
      label: 'مدونة المنتج',
      path: '/admin/product-blog'
    },
    {
      icon: Beaker,
      label: 'إدارة التجارب',
      path: '/admin/experiments'
    },
    {
      icon: Youtube,
      label: 'اليوتيوب',
      path: '/admin/youtube'
    },
    {
      icon: MonitorSpeaker,
      label: 'محتوى يوتيوب',
      path: '/admin/youtube-content'
    },
    {
      icon: Twitter,
      label: 'تويتر',
      path: '/admin/twitter-management'
    },

    {
      icon: MessageSquare,
      label: 'رسائل التواصل',
      path: '/admin/contact-messages'
    },
    {
      icon: Sliders,
      label: 'إدارة الإعلانات',
      path: '/admin/ads-new'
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
    <aside className={`fixed top-0 right-0 h-full ${isCollapsed ? 'w-16' : 'w-64'} bg-white shadow-lg z-50 transition-all duration-300`}>
      {/* Header with toggle button */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <img src="/osfoor.png" alt="عصفور" className="h-8" />
          )}
          <button
            onClick={handleToggle}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            {isCollapsed ? (
              <Menu className="h-5 w-5 text-gray-600" />
            ) : (
              <X className="h-5 w-5 text-gray-600" />
            )}
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="mt-6">
        {menuItems.map((item) => {
          const isActive = isActivePath(item.path);
          return (
            <a
              key={item.path}
              href={item.path}
              className={`flex items-center px-6 py-3 transition-colors group relative ${
                isActive
                  ? 'bg-[#EC4E20] text-white border-r-4 border-[#FF9505]'
                  : 'text-gray-700 hover:bg-gray-50 hover:text-[#EC4E20]'
              }`}
              title={isCollapsed ? item.label : undefined}
            >
              <item.icon className={`h-5 w-5 ml-3 flex-shrink-0 ${isActive ? 'text-white' : ''}`} />
              {!isCollapsed && <span>{item.label}</span>}
              
              {/* Tooltip for collapsed state */}
              {isCollapsed && (
                <div className="absolute right-full mr-2 px-2 py-1 bg-gray-800 text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                  {item.label}
                </div>
              )}
            </a>
          );
        })}
      </nav>
    </aside>
  );
}