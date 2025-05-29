import React, { useState } from 'react';
import { PlusIcon, EditIcon, TrashIcon, EyeIcon, FilterIcon } from 'lucide-react';
export const NewsManagement = () => {
  const [showFilters, setShowFilters] = useState(false);
  const news = [{
    id: 1,
    title: 'قمة عربية تناقش التحديات الاقتصادية في المنطقة',
    category: 'أخبار عاجلة',
    source: 'الجزيرة',
    publishDate: '2024-02-20',
    status: 'published',
    views: 1234
  }
  // Add more news items...
  ];
  return <div>
      <div className="mb-6 flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">إدارة الأخبار</h2>
        <div className="flex space-x-3 space-x-reverse">
          <button onClick={() => setShowFilters(!showFilters)} className="px-4 py-2 text-gray-600 hover:text-[#EC4E20] border border-gray-300 rounded-md flex items-center">
            <FilterIcon className="h-5 w-5 ml-2" />
            تصفية
          </button>
          <button className="px-4 py-2 bg-[#EC4E20] text-white rounded-md hover:bg-[#FF9505] flex items-center">
            <PlusIcon className="h-5 w-5 ml-2" />
            إضافة خبر جديد
          </button>
        </div>
      </div>
      {showFilters && <div className="mb-6 bg-white p-4 rounded-lg shadow space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                الفئة
              </label>
              <select className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20]">
                <option value="">جميع الفئات</option>
                <option value="breaking">أخبار عاجلة</option>
                <option value="sports">رياضة</option>
                {/* Add more categories */}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                المصدر
              </label>
              <select className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20]">
                <option value="">جميع المصادر</option>
                <option value="aljazeera">الجزيرة</option>
                <option value="alarabiya">العربية</option>
                {/* Add more sources */}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                الحالة
              </label>
              <select className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20]">
                <option value="">جميع الحالات</option>
                <option value="published">منشور</option>
                <option value="draft">مسودة</option>
                <option value="archived">مؤرشف</option>
              </select>
            </div>
          </div>
        </div>}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600">
                العنوان
              </th>
              <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600">
                الفئة
              </th>
              <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600">
                المصدر
              </th>
              <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600">
                تاريخ النشر
              </th>
              <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600">
                الحالة
              </th>
              <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600">
                المشاهدات
              </th>
              <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600">
                الإجراءات
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {news.map(item => <tr key={item.id}>
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-gray-900">
                    {item.title}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {item.category}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {item.source}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {item.publishDate}
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    {item.status === 'published' ? 'منشور' : 'مسودة'}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {item.views}
                </td>
                <td className="px-6 py-4">
                  <div className="flex space-x-2 space-x-reverse">
                    <button className="text-gray-400 hover:text-[#EC4E20]">
                      <EyeIcon className="h-5 w-5" />
                    </button>
                    <button className="text-gray-400 hover:text-blue-500">
                      <EditIcon className="h-5 w-5" />
                    </button>
                    <button className="text-gray-400 hover:text-red-500">
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  </div>
                </td>
              </tr>)}
          </tbody>
        </table>
      </div>
    </div>;
};