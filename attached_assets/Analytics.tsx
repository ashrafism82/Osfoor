import React from 'react';
import { Users2Icon, NewspaperIcon, EyeIcon, ActivityIcon } from 'lucide-react';
export const Analytics = () => {
  const stats = [{
    title: 'إجمالي المستخدمين',
    value: '12,345',
    change: '+12%',
    icon: Users2Icon
  }, {
    title: 'الأخبار المنشورة',
    value: '45,678',
    change: '+8%',
    icon: NewspaperIcon
  }, {
    title: 'المشاهدات اليومية',
    value: '98,765',
    change: '+15%',
    icon: EyeIcon
  }, {
    title: 'معدل التفاعل',
    value: '75%',
    change: '+5%',
    icon: ActivityIcon
  }];
  return <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">التحليلات</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map(stat => <div key={stat.title} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <stat.icon className="h-8 w-8 text-[#EC4E20]" />
              <span className={`text-sm font-medium ${stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                {stat.change}
              </span>
            </div>
            <h3 className="text-gray-600 text-sm mb-1">{stat.title}</h3>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </div>)}
      </div>
      {/* Add charts and more detailed analytics here */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            نشاط المستخدمين
          </h3>
          {/* Add user activity chart */}
          <div className="h-80 bg-gray-50 rounded flex items-center justify-center">
            مخطط نشاط المستخدمين
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            توزيع المحتوى
          </h3>
          {/* Add content distribution chart */}
          <div className="h-80 bg-gray-50 rounded flex items-center justify-center">
            مخطط توزيع المحتوى
          </div>
        </div>
      </div>
    </div>;
};