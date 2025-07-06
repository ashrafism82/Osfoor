import { Header } from "../components/Header";
import { Footer } from "../components/Footer";

import { useState } from "react";
import { useTheme } from "../contexts/ThemeContext";
import { 
  User, 
  Mail, 
  Bell, 
  Globe, 
  Shield, 
  Eye, 
  Save, 
  Camera,
  Smartphone,
  Monitor,
  Sun,
  Moon,
  Settings
} from "lucide-react";

interface UserSettings {
  name: string;
  email: string;
  phone: string;
  avatar: string;
  notifications: {
    news: boolean;
    offers: boolean;
    followedTopics: boolean;
    email: boolean;
    push: boolean;
  };
  language: 'ar' | 'en';
  privacy: {
    profileVisibility: 'public' | 'private';
    showEmail: boolean;
    allowMessages: boolean;
  };
  emailPreferences: {
    newsletter: boolean;
    marketing: boolean;
    digest: 'daily' | 'weekly' | 'never';
  };
  theme: 'light' | 'dark' | 'system';
  newsPreferences: {
    autoRefresh: boolean;
    showImages: boolean;
    compactView: boolean;
  };
}

export default function UserSettingsPage() {
  const [activeTab, setActiveTab] = useState('profile');
  const { theme, setTheme } = useTheme();
  const [settings, setSettings] = useState<UserSettings>({
    name: 'أحمد محمد',
    email: 'ahmed@example.com',
    phone: '+966501234567',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
    notifications: {
      news: true,
      offers: false,
      followedTopics: true,
      email: true,
      push: true
    },
    language: 'ar',
    privacy: {
      profileVisibility: 'public',
      showEmail: false,
      allowMessages: true
    },
    emailPreferences: {
      newsletter: true,
      marketing: false,
      digest: 'daily'
    },
    theme: 'light',
    newsPreferences: {
      autoRefresh: true,
      showImages: true,
      compactView: false
    }
  });

  const updateSettings = (section: keyof UserSettings, key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...(prev[section] as any),
        [key]: value
      }
    }));
  };

  const saveSettings = () => {
    // Here you would save to backend
    console.log('Saving settings:', settings);
    alert('تم حفظ الإعدادات بنجاح');
  };

  const tabs = [
    { id: 'profile', name: 'الملف الشخصي', icon: User },
    { id: 'notifications', name: 'الإشعارات', icon: Bell },
    { id: 'privacy', name: 'الخصوصية', icon: Shield },
    { id: 'preferences', name: 'التفضيلات', icon: Settings },
    { id: 'display', name: 'العرض', icon: Monitor }
  ];

  return (
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen" dir="rtl">
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm">
          <div className="border-b border-gray-200 p-6">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">إعدادات الحساب</h1>
            <p className="text-gray-600 mt-1">إدارة حسابك وتفضيلاتك</p>
          </div>

          <div className="flex">
            {/* Sidebar */}
            <div className="w-64 border-l border-gray-200 p-6">
              <nav className="space-y-2">
                {tabs.map((tab) => {
                  const IconComponent = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                        activeTab === tab.id
                          ? 'bg-[#EC4E20] text-white'
                          : 'text-gray-600 hover:text-[#EC4E20] hover:bg-gray-50'
                      }`}
                    >
                      <IconComponent className="h-5 w-5 ml-3" />
                      {tab.name}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Content */}
            <div className="flex-1 p-6">
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">المعلومات الشخصية</h2>
                  
                  {/* Avatar */}
                  <div className="flex items-center space-x-6 space-x-reverse">
                    <div className="relative">
                      <img 
                        src={settings.avatar} 
                        alt="الصورة الشخصية"
                        className="w-20 h-20 rounded-full object-cover"
                      />
                      <button className="absolute bottom-0 left-0 bg-[#EC4E20] text-white p-1.5 rounded-full hover:bg-[#FF9505] transition-colors">
                        <Camera className="h-3 w-3" />
                      </button>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-900 dark:text-white">الصورة الشخصية</h3>
                      <p className="text-xs text-gray-500">JPG أو PNG. الحد الأقصى 2MB</p>
                    </div>
                  </div>

                  {/* Form Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">الاسم الكامل</label>
                      <input 
                        type="text"
                        value={settings.name}
                        onChange={(e) => setSettings({...settings, name: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">البريد الإلكتروني</label>
                      <input 
                        type="email"
                        value={settings.email}
                        onChange={(e) => setSettings({...settings, email: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                        dir="ltr"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">رقم الهاتف</label>
                      <input 
                        type="tel"
                        value={settings.phone}
                        onChange={(e) => setSettings({...settings, phone: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                        dir="ltr"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">اللغة</label>
                      <select 
                        value={settings.language}
                        onChange={(e) => setSettings({...settings, language: e.target.value as 'ar' | 'en'})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                      >
                        <option value="ar">العربية</option>
                        <option value="en">English</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">إعدادات الإشعارات</h2>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-medium text-gray-900 dark:text-white">إشعارات الأخبار</h3>
                        <p className="text-sm text-gray-500">تلقي إشعارات عند توفر أخبار جديدة</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={settings.notifications.news}
                          onChange={(e) => updateSettings('notifications', 'news', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#EC4E20]"></div>
                      </label>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-medium text-gray-900 dark:text-white">العروض والخصومات</h3>
                        <p className="text-sm text-gray-500">تلقي إشعارات حول العروض الخاصة</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={settings.notifications.offers}
                          onChange={(e) => updateSettings('notifications', 'offers', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#EC4E20]"></div>
                      </label>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-medium text-gray-900 dark:text-white">المواضيع المتابعة</h3>
                        <p className="text-sm text-gray-500">إشعارات حول المواضيع التي تتابعها</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={settings.notifications.followedTopics}
                          onChange={(e) => updateSettings('notifications', 'followedTopics', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#EC4E20]"></div>
                      </label>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-medium text-gray-900 dark:text-white">البريد الإلكتروني</h3>
                        <p className="text-sm text-gray-500">تلقي إشعارات عبر البريد الإلكتروني</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={settings.notifications.email}
                          onChange={(e) => updateSettings('notifications', 'email', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#EC4E20]"></div>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'privacy' && (
                <div className="space-y-6">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">إعدادات الخصوصية</h2>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">رؤية الملف الشخصي</label>
                      <select 
                        value={settings.privacy.profileVisibility}
                        onChange={(e) => updateSettings('privacy', 'profileVisibility', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                      >
                        <option value="public">عام - يمكن للجميع رؤيته</option>
                        <option value="private">خاص - للأصدقاء فقط</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-medium text-gray-900 dark:text-white">إظهار البريد الإلكتروني</h3>
                        <p className="text-sm text-gray-500">السماح للآخرين برؤية بريدك الإلكتروني</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={settings.privacy.showEmail}
                          onChange={(e) => updateSettings('privacy', 'showEmail', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#EC4E20]"></div>
                      </label>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-medium text-gray-900 dark:text-white">السماح بالرسائل</h3>
                        <p className="text-sm text-gray-500">السماح للمستخدمين بإرسال رسائل لك</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={settings.privacy.allowMessages}
                          onChange={(e) => updateSettings('privacy', 'allowMessages', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#EC4E20]"></div>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'preferences' && (
                <div className="space-y-6">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">تفضيلات الأخبار</h2>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">ملخص الأخبار</label>
                      <select 
                        value={settings.emailPreferences.digest}
                        onChange={(e) => updateSettings('emailPreferences', 'digest', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                      >
                        <option value="daily">يومي</option>
                        <option value="weekly">أسبوعي</option>
                        <option value="never">أبداً</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-medium text-gray-900 dark:text-white">التحديث التلقائي</h3>
                        <p className="text-sm text-gray-500">تحديث الأخبار تلقائياً كل دقيقتين</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={settings.newsPreferences.autoRefresh}
                          onChange={(e) => updateSettings('newsPreferences', 'autoRefresh', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#EC4E20]"></div>
                      </label>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-medium text-gray-900 dark:text-white">إظهار الصور</h3>
                        <p className="text-sm text-gray-500">عرض صور الأخبار في القوائم</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={settings.newsPreferences.showImages}
                          onChange={(e) => updateSettings('newsPreferences', 'showImages', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#EC4E20]"></div>
                      </label>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-medium text-gray-900 dark:text-white">العرض المضغوط</h3>
                        <p className="text-sm text-gray-500">عرض المزيد من الأخبار في مساحة أقل</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={settings.newsPreferences.compactView}
                          onChange={(e) => updateSettings('newsPreferences', 'compactView', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#EC4E20]"></div>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'display' && (
                <div className="space-y-6">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">إعدادات العرض</h2>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">المظهر</label>
                      <div className="grid grid-cols-3 gap-4">
                        <button
                          onClick={() => setTheme('light')}
                          className={`p-4 border-2 rounded-lg flex flex-col items-center transition-colors ${
                            theme === 'light' 
                              ? 'border-[#EC4E20] bg-orange-50 dark:bg-orange-900/30' 
                              : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 bg-white dark:bg-gray-700'
                          }`}
                        >
                          <Sun className={`h-6 w-6 mb-2 ${theme === 'light' ? 'text-[#EC4E20]' : 'text-gray-700 dark:text-gray-300'}`} />
                          <span className={`text-sm ${theme === 'light' ? 'text-[#EC4E20] font-medium' : 'text-gray-700 dark:text-gray-300'}`}>فاتح</span>
                        </button>
                        
                        <button
                          onClick={() => setTheme('dark')}
                          className={`p-4 border-2 rounded-lg flex flex-col items-center transition-colors ${
                            theme === 'dark' 
                              ? 'border-[#EC4E20] bg-orange-50 dark:bg-orange-900/30' 
                              : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 bg-white dark:bg-gray-700'
                          }`}
                        >
                          <Moon className={`h-6 w-6 mb-2 ${theme === 'dark' ? 'text-[#EC4E20]' : 'text-gray-700 dark:text-gray-300'}`} />
                          <span className={`text-sm ${theme === 'dark' ? 'text-[#EC4E20] font-medium' : 'text-gray-700 dark:text-gray-300'}`}>داكن</span>
                        </button>
                        
                        <button
                          onClick={() => setTheme('system')}
                          className={`p-4 border-2 rounded-lg flex flex-col items-center transition-colors ${
                            theme === 'system' 
                              ? 'border-[#EC4E20] bg-orange-50 dark:bg-orange-900/30' 
                              : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 bg-white dark:bg-gray-700'
                          }`}
                        >
                          <Monitor className={`h-6 w-6 mb-2 ${theme === 'system' ? 'text-[#EC4E20]' : 'text-gray-700 dark:text-gray-300'}`} />
                          <span className={`text-sm ${theme === 'system' ? 'text-[#EC4E20] font-medium' : 'text-gray-700 dark:text-gray-300'}`}>النظام</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Save Button */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <button 
                  onClick={saveSettings}
                  className="bg-[#EC4E20] text-white px-6 py-2.5 rounded-lg hover:bg-[#FF9505] transition-colors font-medium flex items-center"
                >
                  <Save className="h-5 w-5 ml-2" />
                  حفظ التغييرات
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}