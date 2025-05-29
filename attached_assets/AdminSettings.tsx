import React, { useState } from 'react';
import { Settings, Globe, Bell, Mail, Shield, Database, Save, Loader } from 'lucide-react';
export const AdminSettings = () => {
  const [isLoading, setIsLoading] = useState(false);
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
  return <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold text-gray-800">إعدادات النظام</h2>
        <button onClick={handleSave} disabled={isLoading} className="flex items-center px-4 py-2 bg-[#EC4E20] text-white rounded-md hover:bg-[#FF9505] transition-colors disabled:opacity-50">
          {isLoading ? <Loader className="h-5 w-5 ml-2 animate-spin" /> : <Save className="h-5 w-5 ml-2" />}
          حفظ التغييرات
        </button>
      </div>
      <div className="space-y-6">
        {/* General Settings */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <SectionTitle icon={Settings} title="الإعدادات العامة" />
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                اسم الموقع
              </label>
              <input type="text" defaultValue="عصفور" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                وصف الموقع
              </label>
              <textarea rows={3} defaultValue="موقع إخباري شامل" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20]" />
            </div>
          </div>
        </section>
        {/* Cache Settings */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <SectionTitle icon={Database} title="إعدادات التخزين المؤقت" />
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-gray-700">
                  تفعيل التخزين المؤقت
                </h3>
                <p className="text-sm text-gray-500">
                  تحسين أداء الموقع عن طريق تخزين البيانات مؤقتاً
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#EC4E20]"></div>
              </label>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                مدة التخزين المؤقت (بالدقائق)
              </label>
              <input type="number" defaultValue={60} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20]" />
            </div>
          </div>
        </section>
        {/* Security Settings */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <SectionTitle icon={Shield} title="إعدادات الأمان" />
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-gray-700">
                  المصادقة الثنائية
                </h3>
                <p className="text-sm text-gray-500">
                  تفعيل المصادقة الثنائية لحسابات المشرفين
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#EC4E20]"></div>
              </label>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                مدة جلسة المشرف (بالدقائق)
              </label>
              <input type="number" defaultValue={120} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20]" />
            </div>
          </div>
        </section>
      </div>
    </div>;
};