import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { Save, Globe, Shield, Bell, Database, Mail, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "../../lib/queryClient";

export default function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const [settings, setSettings] = useState({
    siteName: "عصفور",
    siteDescription: "موقع إخباري شامل للعالم العربي",
    defaultLanguage: "ar",
    timezone: "Asia/Riyadh",
    adminEmail: "admin@osfoor.news",
    smtpHost: "",
    smtpPort: "587",
    smtpUsername: "",
    smtpPassword: "",
    enableSSL: true,
    enableAnalytics: true,
    analyticsCode: "",
    cacheEnabled: true,
    cacheDuration: "3600"
  });

  // Fetch current settings
  const { data: currentSettings, isLoading } = useQuery({
    queryKey: ['/api/admin/settings'],
    queryFn: () => fetch('/api/admin/settings').then(res => res.json())
  });

  // Update settings mutation
  const updateSettings = useMutation({
    mutationFn: (data: any) => apiRequest('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(data),
      headers: { 'Content-Type': 'application/json' }
    }),
    onSuccess: () => {
      alert('تم حفظ الإعدادات بنجاح');
      queryClient.invalidateQueries({ queryKey: ['/api/admin/settings'] });
    },
    onError: (error) => {
      console.error('Error updating settings:', error);
      alert('حدث خطأ في حفظ الإعدادات');
    }
  });

  // Load settings when data is fetched
  useEffect(() => {
    if (currentSettings && !isLoading) {
      setSettings({
        siteName: currentSettings.siteName || "عصفور",
        siteDescription: currentSettings.siteDescription || "موقع إخباري شامل للعالم العربي",
        defaultLanguage: currentSettings.defaultLanguage || "ar",
        timezone: currentSettings.timezone || "Asia/Riyadh",
        adminEmail: currentSettings.adminEmail || "admin@osfoor.news",
        smtpHost: currentSettings.smtpHost || "",
        smtpPort: currentSettings.smtpPort || "587",
        smtpUsername: currentSettings.smtpUsername || "",
        smtpPassword: currentSettings.smtpPassword || "",
        enableSSL: currentSettings.enableSSL !== false,
        enableAnalytics: currentSettings.enableAnalytics !== false,
        analyticsCode: currentSettings.analyticsCode || "",
        cacheEnabled: currentSettings.cacheEnabled !== false,
        cacheDuration: currentSettings.cacheDuration || "3600"
      });
    }
  }, [currentSettings, isLoading]);

  const handleSave = () => {
    updateSettings.mutate(settings);
  };

  return (
    <AdminDashboard>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">إعدادات النظام</h1>
          <button 
            onClick={handleSave}
            className="bg-[#EC4E20] text-white px-6 py-2 rounded-lg hover:bg-[#FF9505] transition-colors flex items-center"
          >
            <Save className="h-4 w-4 ml-2" />
            حفظ التغييرات
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* General Settings */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center mb-4">
              <Globe className="h-5 w-5 text-[#EC4E20] ml-2" />
              <h2 className="text-lg font-semibold text-gray-900">الإعدادات العامة</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">اسم الموقع</label>
                <input
                  type="text"
                  value={settings.siteName}
                  onChange={(e) => setSettings({...settings, siteName: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني للإدارة</label>
                <input
                  type="email"
                  value={settings.adminEmail}
                  onChange={(e) => setSettings({...settings, adminEmail: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                  placeholder="admin@osfoor.news"
                />
                <p className="text-sm text-gray-500 mt-1">يتم إرسال رسائل نموذج الاتصال إلى هذا البريد</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">وصف الموقع</label>
                <textarea
                  value={settings.siteDescription}
                  onChange={(e) => setSettings({...settings, siteDescription: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">اللغة الافتراضية</label>
                <select
                  value={settings.defaultLanguage}
                  onChange={(e) => setSettings({...settings, defaultLanguage: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                >
                  <option value="ar">العربية</option>
                  <option value="en">الإنجليزية</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">المنطقة الزمنية</label>
                <select
                  value={settings.timezone}
                  onChange={(e) => setSettings({...settings, timezone: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                >
                  <option value="Asia/Riyadh">الرياض</option>
                  <option value="Asia/Dubai">دبي</option>
                  <option value="Asia/Kuwait">الكويت</option>
                  <option value="Asia/Qatar">قطر</option>
                </select>
              </div>
            </div>
          </div>



          {/* Email Settings */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <Mail className="h-5 w-5 text-[#EC4E20] ml-2" />
                <h2 className="text-lg font-semibold text-gray-900">إعدادات البريد الإلكتروني</h2>
              </div>
              
              {/* SendGrid Status Indicator */}
              <div className="flex items-center space-x-2 space-x-reverse">
                <AlertTriangle className="h-4 w-4 text-yellow-500" />
                <span className="text-sm text-yellow-600">يتطلب تحقق النطاق</span>
              </div>
            </div>

            {/* SendGrid Setup Guide */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <div className="flex items-start">
                <AlertTriangle className="h-5 w-5 text-yellow-500 mt-0.5 ml-2 flex-shrink-0" />
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-yellow-800 mb-2">إعداد SendGrid مطلوب</h3>
                  <div className="text-sm text-yellow-700 space-y-1">
                    <p>لتفعيل إرسال رسائل نموذج الاتصال، يجب تحقق نطاق SendGrid:</p>
                    <ol className="list-decimal list-inside space-y-1 mt-2">
                      <li>انتقل إلى <a href="https://app.sendgrid.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">SendGrid Dashboard</a></li>
                      <li>اذهب إلى Settings → Sender Authentication</li>
                      <li>أضف نطاق "osfoor.news" أو تحقق من البريد "admin@osfoor.news"</li>
                      <li>اتبع تعليمات التحقق من SendGrid</li>
                    </ol>
                    <p className="mt-2 text-xs">الحالة الحالية: SendGrid API مُكوَّن، يحتاج تحقق النطاق فقط</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">خادم SMTP</label>
                <input
                  type="text"
                  value={settings.smtpHost}
                  onChange={(e) => setSettings({...settings, smtpHost: e.target.value})}
                  placeholder="smtp.example.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">منفذ SMTP</label>
                <input
                  type="text"
                  value={settings.smtpPort}
                  onChange={(e) => setSettings({...settings, smtpPort: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">اسم المستخدم</label>
                <input
                  type="text"
                  value={settings.smtpUsername}
                  onChange={(e) => setSettings({...settings, smtpUsername: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">كلمة المرور</label>
                <input
                  type="password"
                  value={settings.smtpPassword}
                  onChange={(e) => setSettings({...settings, smtpPassword: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium text-gray-700">تفعيل SSL</label>
                  <p className="text-xs text-gray-500">استخدام اتصال آمن</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.enableSSL}
                  onChange={(e) => setSettings({...settings, enableSSL: e.target.checked})}
                  className="rounded text-[#EC4E20] focus:ring-[#EC4E20]"
                />
              </div>
            </div>
          </div>

          {/* Performance Settings */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center mb-4">
              <Database className="h-5 w-5 text-[#EC4E20] ml-2" />
              <h2 className="text-lg font-semibold text-gray-900">إعدادات الأداء</h2>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium text-gray-700">تفعيل التخزين المؤقت</label>
                  <p className="text-xs text-gray-500">تحسين سرعة تحميل الصفحات</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.cacheEnabled}
                  onChange={(e) => setSettings({...settings, cacheEnabled: e.target.checked})}
                  className="rounded text-[#EC4E20] focus:ring-[#EC4E20]"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">مدة التخزين المؤقت (ثانية)</label>
                <input
                  type="number"
                  value={settings.cacheDuration}
                  onChange={(e) => setSettings({...settings, cacheDuration: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium text-gray-700">تفعيل الإحصائيات</label>
                  <p className="text-xs text-gray-500">تتبع زيارات الموقع</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.enableAnalytics}
                  onChange={(e) => setSettings({...settings, enableAnalytics: e.target.checked})}
                  className="rounded text-[#EC4E20] focus:ring-[#EC4E20]"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">كود الإحصائيات</label>
                <textarea
                  value={settings.analyticsCode}
                  onChange={(e) => setSettings({...settings, analyticsCode: e.target.value})}
                  placeholder="أدخل كود Google Analytics أو أي خدمة إحصائيات أخرى"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminDashboard>
  );
}