import React, { useState } from 'react';
import { User, Bell, Globe, Shield, Mail, Moon, Camera, Save, Loader } from 'lucide-react';
interface UserSettings {
  name: string;
  email: string;
  phone: string;
  avatar: string;
  notifications: {
    news: boolean;
    offers: boolean;
    followedTopics: boolean;
  };
  language: 'ar';
  privacy: {
    profileVisibility: 'public' | 'private';
    showEmail: boolean;
  };
  emailPreferences: {
    newsletter: boolean;
    marketing: boolean;
    digest: 'daily' | 'weekly' | 'never';
  };
  theme: 'light' | 'dark' | 'system';
}
export const UserProfilePage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [settings, setSettings] = useState<UserSettings>({
    name: 'محمد أحمد',
    email: 'mohammed@example.com',
    phone: '+966 50 123 4567',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
    notifications: {
      news: true,
      offers: true,
      followedTopics: true
    },
    language: 'ar',
    privacy: {
      profileVisibility: 'public',
      showEmail: false
    },
    emailPreferences: {
      newsletter: true,
      marketing: false,
      digest: 'daily'
    },
    theme: 'light'
  });
  const handleSave = async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
  };
  const SectionTitle = ({
    icon: Icon,
    title
  }: {
    icon: any;
    title: string;
  }) => <div className="flex items-center mb-4 pb-2 border-b">
      <Icon className="h-5 w-5 text-[#EC4E20] ml-2" />
      <h2 className="text-lg font-semibold">{title}</h2>
    </div>;
  return <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-[#EC4E20]">إعدادات الحساب</h1>
        <button onClick={handleSave} disabled={isLoading} className="flex items-center px-4 py-2 bg-[#EC4E20] text-white rounded-md hover:bg-[#FF9505] transition-colors disabled:opacity-50">
          {isLoading ? <Loader className="h-5 w-5 ml-2 animate-spin" /> : <Save className="h-5 w-5 ml-2" />}
          حفظ التغييرات
        </button>
      </div>
      <div className="space-y-8">
        {/* Personal Information */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <SectionTitle icon={User} title="المعلومات الشخصية" />
          <div className="flex items-start mb-6">
            <div className="relative ml-6">
              <img src={settings.avatar} alt={settings.name} className="w-24 h-24 rounded-full object-cover" />
              <button className="absolute bottom-0 right-0 p-2 bg-[#EC4E20] rounded-full text-white hover:bg-[#FF9505]">
                <Camera className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  الاسم
                </label>
                <input type="text" value={settings.name} onChange={e => setSettings({
                ...settings,
                name: e.target.value
              })} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  البريد الإلكتروني
                </label>
                <input type="email" value={settings.email} onChange={e => setSettings({
                ...settings,
                email: e.target.value
              })} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent" dir="ltr" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  رقم الهاتف
                </label>
                <input type="tel" value={settings.phone} onChange={e => setSettings({
                ...settings,
                phone: e.target.value
              })} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent" dir="ltr" />
              </div>
            </div>
          </div>
        </section>
        {/* Notifications */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <SectionTitle icon={Bell} title="الإشعارات" />
          <div className="space-y-4">
            <label className="flex items-center">
              <input type="checkbox" checked={settings.notifications.news} onChange={e => setSettings({
              ...settings,
              notifications: {
                ...settings.notifications,
                news: e.target.checked
              }
            })} className="rounded border-gray-300 text-[#EC4E20] focus:ring-[#EC4E20]" />
              <span className="mr-2">الأخبار العاجلة والتحديثات</span>
            </label>
            <label className="flex items-center">
              <input type="checkbox" checked={settings.notifications.offers} onChange={e => setSettings({
              ...settings,
              notifications: {
                ...settings.notifications,
                offers: e.target.checked
              }
            })} className="rounded border-gray-300 text-[#EC4E20] focus:ring-[#EC4E20]" />
              <span className="mr-2">العروض والتخفيضات</span>
            </label>
            <label className="flex items-center">
              <input type="checkbox" checked={settings.notifications.followedTopics} onChange={e => setSettings({
              ...settings,
              notifications: {
                ...settings.notifications,
                followedTopics: e.target.checked
              }
            })} className="rounded border-gray-300 text-[#EC4E20] focus:ring-[#EC4E20]" />
              <span className="mr-2">المواضيع التي تتابعها</span>
            </label>
          </div>
        </section>
        {/* Language */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <SectionTitle icon={Globe} title="اللغة" />
          <div>
            <button className="px-4 py-2 rounded-md bg-[#EC4E20] text-white">
              العربية
            </button>
          </div>
        </section>
        {/* Privacy */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <SectionTitle icon={Shield} title="الخصوصية" />
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                إظهار الملف الشخصي
              </label>
              <select value={settings.privacy.profileVisibility} onChange={e => setSettings({
              ...settings,
              privacy: {
                ...settings.privacy,
                profileVisibility: e.target.value as 'public' | 'private'
              }
            })} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent">
                <option value="public">عام</option>
                <option value="private">خاص</option>
              </select>
            </div>
            <label className="flex items-center">
              <input type="checkbox" checked={settings.privacy.showEmail} onChange={e => setSettings({
              ...settings,
              privacy: {
                ...settings.privacy,
                showEmail: e.target.checked
              }
            })} className="rounded border-gray-300 text-[#EC4E20] focus:ring-[#EC4E20]" />
              <span className="mr-2">إظهار البريد الإلكتروني للزوار</span>
            </label>
          </div>
        </section>
        {/* Email Preferences */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <SectionTitle icon={Mail} title="تفضيلات البريد الإلكتروني" />
          <div className="space-y-4">
            <label className="flex items-center">
              <input type="checkbox" checked={settings.emailPreferences.newsletter} onChange={e => setSettings({
              ...settings,
              emailPreferences: {
                ...settings.emailPreferences,
                newsletter: e.target.checked
              }
            })} className="rounded border-gray-300 text-[#EC4E20] focus:ring-[#EC4E20]" />
              <span className="mr-2">النشرة الإخبارية</span>
            </label>
            <label className="flex items-center">
              <input type="checkbox" checked={settings.emailPreferences.marketing} onChange={e => setSettings({
              ...settings,
              emailPreferences: {
                ...settings.emailPreferences,
                marketing: e.target.checked
              }
            })} className="rounded border-gray-300 text-[#EC4E20] focus:ring-[#EC4E20]" />
              <span className="mr-2">العروض التسويقية</span>
            </label>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ملخص الأخبار
              </label>
              <select value={settings.emailPreferences.digest} onChange={e => setSettings({
              ...settings,
              emailPreferences: {
                ...settings.emailPreferences,
                digest: e.target.value as 'daily' | 'weekly' | 'never'
              }
            })} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent">
                <option value="daily">يومياً</option>
                <option value="weekly">أسبوعياً</option>
                <option value="never">لا أريد</option>
              </select>
            </div>
          </div>
        </section>
        {/* Theme */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <SectionTitle icon={Moon} title="المظهر" />
          <div className="space-x-4 space-x-reverse">
            <button onClick={() => setSettings({
            ...settings,
            theme: 'light'
          })} className={`px-4 py-2 rounded-md ${settings.theme === 'light' ? 'bg-[#EC4E20] text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
              فاتح
            </button>
            <button onClick={() => setSettings({
            ...settings,
            theme: 'dark'
          })} className={`px-4 py-2 rounded-md ${settings.theme === 'dark' ? 'bg-[#EC4E20] text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
              داكن
            </button>
            <button onClick={() => setSettings({
            ...settings,
            theme: 'system'
          })} className={`px-4 py-2 rounded-md ${settings.theme === 'system' ? 'bg-[#EC4E20] text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
              تلقائي
            </button>
          </div>
        </section>
      </div>
    </div>;
};