import React from 'react';
import { LayoutDashboardIcon, UsersIcon, NewspaperIcon, FolderIcon, SettingsIcon, BarChart3Icon, GlobeIcon } from 'lucide-react';
export const AdminSidebar = () => {
  const menuItems = [{
    icon: LayoutDashboardIcon,
    label: 'الرئيسية',
    path: '/admin'
  }, {
    icon: UsersIcon,
    label: 'المستخدمون',
    path: '/admin/users'
  }, {
    icon: NewspaperIcon,
    label: 'الأخبار',
    path: '/admin/news'
  }, {
    icon: FolderIcon,
    label: 'الفئات',
    path: '/admin/categories'
  }, {
    icon: GlobeIcon,
    label: 'الدول',
    path: '/admin/countries'
  }, {
    icon: BarChart3Icon,
    label: 'التحليلات',
    path: '/admin/analytics'
  }, {
    icon: SettingsIcon,
    label: 'الإعدادات',
    path: '/admin/settings'
  }];
  return <aside className="fixed top-0 right-0 h-full w-64 bg-white shadow-lg">
      <div className="p-6">
        <img src="/osfoor.png" alt="عصفور" className="h-8 mx-auto" />
      </div>
      <nav className="mt-6">
        {menuItems.map(item => <a key={item.path} href={item.path} className="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-50 hover:text-[#EC4E20]">
            <item.icon className="h-5 w-5 ml-3" />
            <span>{item.label}</span>
          </a>)}
      </nav>
    </aside>;
};