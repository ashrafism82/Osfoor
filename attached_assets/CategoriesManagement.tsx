import React, { useState } from 'react';
import { PlusIcon, EditIcon, TrashIcon, GripVerticalIcon, ChevronDownIcon, ChevronUpIcon } from 'lucide-react';
export const CategoriesManagement = () => {
  const [expandedCategory, setExpandedCategory] = useState<number | null>(null);
  const categories = [{
    id: 1,
    name: 'أخبار عاجلة',
    description: 'آخر الأخبار والمستجدات',
    articlesCount: 156,
    subCategories: [{
      id: 11,
      name: 'سياسة',
      articlesCount: 45
    }, {
      id: 12,
      name: 'اقتصاد',
      articlesCount: 32
    }, {
      id: 13,
      name: 'مجتمع',
      articlesCount: 79
    }]
  }
  // Add more categories...
  ];
  return <div>
      <div className="mb-6 flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">إدارة الفئات</h2>
        <button className="px-4 py-2 bg-[#EC4E20] text-white rounded-md hover:bg-[#FF9505] flex items-center">
          <PlusIcon className="h-5 w-5 ml-2" />
          إضافة فئة جديدة
        </button>
      </div>
      <div className="space-y-4">
        {categories.map(category => <div key={category.id} className="bg-white rounded-lg shadow">
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center">
                <GripVerticalIcon className="h-5 w-5 text-gray-400 ml-3" />
                <div>
                  <h3 className="text-lg font-medium text-gray-900">
                    {category.name}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {category.description}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-4 space-x-reverse">
                <span className="text-sm text-gray-500">
                  {category.articlesCount} مقال
                </span>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <button className="text-gray-400 hover:text-blue-500">
                    <EditIcon className="h-5 w-5" />
                  </button>
                  <button className="text-gray-400 hover:text-red-500">
                    <TrashIcon className="h-5 w-5" />
                  </button>
                  <button onClick={() => setExpandedCategory(expandedCategory === category.id ? null : category.id)} className="text-gray-400 hover:text-[#EC4E20]">
                    {expandedCategory === category.id ? <ChevronUpIcon className="h-5 w-5" /> : <ChevronDownIcon className="h-5 w-5" />}
                  </button>
                </div>
              </div>
            </div>
            {expandedCategory === category.id && <div className="border-t">
                <div className="p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="text-sm font-medium text-gray-700">
                      الفئات الفرعية
                    </h4>
                    <button className="text-sm text-[#EC4E20] hover:text-[#FF9505] flex items-center">
                      <PlusIcon className="h-4 w-4 ml-1" />
                      إضافة فئة فرعية
                    </button>
                  </div>
                  <div className="space-y-2">
                    {category.subCategories.map(sub => <div key={sub.id} className="flex items-center justify-between py-2 px-4 bg-gray-50 rounded-md">
                        <span className="text-sm text-gray-700">
                          {sub.name}
                        </span>
                        <div className="flex items-center space-x-4 space-x-reverse">
                          <span className="text-sm text-gray-500">
                            {sub.articlesCount} مقال
                          </span>
                          <div className="flex items-center space-x-2 space-x-reverse">
                            <button className="text-gray-400 hover:text-blue-500">
                              <EditIcon className="h-4 w-4" />
                            </button>
                            <button className="text-gray-400 hover:text-red-500">
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>)}
                  </div>
                </div>
              </div>}
          </div>)}
      </div>
    </div>;
};