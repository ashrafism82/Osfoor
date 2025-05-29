import React from 'react';
export const SearchFilters = () => {
  const categories = ['أخبار عاجلة', 'رياضة', 'تكنولوجيا', 'ترفيه', 'أعمال', 'علوم', 'صحة', 'ثقافة'];
  const sources = ['الجزيرة', 'العربية', 'رويترز', 'BBC عربي', 'CNN عربي', 'الاقتصادية', 'الشرق الأوسط'];
  const contentTypes = [{
    id: 'articles',
    label: 'مقالات',
    count: 856
  }, {
    id: 'videos',
    label: 'فيديوهات',
    count: 245
  }, {
    id: 'news',
    label: 'أخبار',
    count: 1432
  }, {
    id: 'tweets',
    label: 'تغريدات',
    count: 567
  }];
  return <div className="bg-white p-4 rounded-lg shadow-sm mb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* Content Type */}
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-3">نوع المحتوى</h3>
        <div className="space-y-2">
          {contentTypes.map(type => <label key={type.id} className="flex items-center">
              <input type="checkbox" className="rounded border-gray-300 text-[#EC4E20] focus:ring-[#EC4E20]" />
              <span className="mr-2 text-sm text-gray-600">{type.label}</span>
              <span className="mr-1 text-xs text-gray-400">({type.count})</span>
            </label>)}
        </div>
      </div>
      {/* Categories */}
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-3">الفئات</h3>
        <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20]">
          <option value="">جميع الفئات</option>
          {categories.map(category => <option key={category} value={category}>
              {category}
            </option>)}
        </select>
      </div>
      {/* Sources */}
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-3">المصادر</h3>
        <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20]">
          <option value="">جميع المصادر</option>
          {sources.map(source => <option key={source} value={source}>
              {source}
            </option>)}
        </select>
      </div>
      {/* Date Range */}
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-3">التاريخ</h3>
        <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20]">
          <option value="all">كل الوقت</option>
          <option value="day">آخر 24 ساعة</option>
          <option value="week">آخر أسبوع</option>
          <option value="month">آخر شهر</option>
          <option value="year">آخر سنة</option>
        </select>
      </div>
    </div>;
};