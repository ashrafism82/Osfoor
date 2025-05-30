import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { Save, Globe, Shield, Bell, Database, Mail } from "lucide-react";
import { useState } from "react";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    siteName: "عصفور",
    siteDescription: "موقع إخباري شامل للعالم العربي",
    defaultLanguage: "ar",
    timezone: "Asia/Riyadh",
    enableComments: true,
    enableNotifications: true,
    moderateComments: true,
    maxFileSize: "10",
    allowedFileTypes: "jpg,jpeg,png,gif,pdf",
    smtpHost: "",
    smtpPort: "587",
    smtpUsername: "",
    smtpPassword: "",
    enableSSL: true,
    maintenanceMode: false,
    enableAnalytics: true,
    analyticsCode: "",
    cacheEnabled: true,
    cacheDuration: "3600"
  });

  const handleSave = () => {
    console.log('Saving settings:', settings);
    alert('تم حفظ الإعدادات بنجاح');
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

          {/* Security Settings */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center mb-4">
              <Shield className="h-5 w-5 text-[#EC4E20] ml-2" />
              <h2 className="text-lg font-semibold text-gray-900">إعدادات الأمان</h2>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium text-gray-700">تفعيل التعليقات</label>
                  <p className="text-xs text-gray-500">السماح للمستخدمين بالتعليق على المقالات</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.enableComments}
                  onChange={(e) => setSettings({...settings, enableComments: e.target.checked})}
                  className="rounded text-[#EC4E20] focus:ring-[#EC4E20]"
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium text-gray-700">مراجعة التعليقات</label>
                  <p className="text-xs text-gray-500">مراجعة التعليقات قبل النشر</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.moderateComments}
                  onChange={(e) => setSettings({...settings, moderateComments: e.target.checked})}
                  className="rounded text-[#EC4E20] focus:ring-[#EC4E20]"
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium text-gray-700">وضع الصيانة</label>
                  <p className="text-xs text-gray-500">إغلاق الموقع مؤقتاً للصيانة</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.maintenanceMode}
                  onChange={(e) => setSettings({...settings, maintenanceMode: e.target.checked})}
                  className="rounded text-[#EC4E20] focus:ring-[#EC4E20]"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الحد الأقصى لحجم الملف (MB)</label>
                <input
                  type="number"
                  value={settings.maxFileSize}
                  onChange={(e) => setSettings({...settings, maxFileSize: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">أنواع الملفات المسموحة</label>
                <input
                  type="text"
                  value={settings.allowedFileTypes}
                  onChange={(e) => setSettings({...settings, allowedFileTypes: e.target.value})}
                  placeholder="jpg,jpeg,png,gif,pdf"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Email Settings */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center mb-4">
              <Mail className="h-5 w-5 text-[#EC4E20] ml-2" />
              <h2 className="text-lg font-semibold text-gray-900">إعدادات البريد الإلكتروني</h2>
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