import React from 'react';
import { Book, Users, Calendar, Heart, GraduationCap, Globe, BookOpen, BoxIcon } from 'lucide-react';
const subCategories = [{
  id: 'quran',
  name: 'القرآن الكريم',
  description: 'تفسير وتلاوات وعلوم القرآن',
  icon: Book
}, {
  id: 'hadith',
  name: 'الحديث الشريف',
  description: 'الأحاديث النبوية وشروحها',
  icon: BookOpen
}, {
  id: 'fiqh',
  name: 'الفقه الإسلامي',
  description: 'الأحكام الشرعية والفتاوى',
  icon: BoxIcon
}, {
  id: 'lectures',
  name: 'محاضرات دينية',
  description: 'دروس ومحاضرات للعلماء',
  icon: Users
}, {
  id: 'occasions',
  name: 'المناسبات الدينية',
  description: 'رمضان والأعياد والمناسبات',
  icon: Calendar
}, {
  id: 'ethics',
  name: 'الأخلاق والقيم',
  description: 'القيم الإسلامية والتزكية',
  icon: Heart
}, {
  id: 'education',
  name: 'التعليم الديني',
  description: 'المدارس والمعاهد الشرعية',
  icon: GraduationCap
}, {
  id: 'dawah',
  name: 'الدعوة الإسلامية',
  description: 'نشر الدعوة والتعريف بالإسلام',
  icon: Globe
}];
export const ReligionPage = () => {
  return <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#EC4E20] mb-2">الدين</h1>
        <p className="text-gray-600">
          آخر الأخبار والمقالات في الشؤون الدينية والإسلامية
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {subCategories.map(category => {
        const Icon = category.icon;
        return <div key={category.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center mb-4">
                <Icon className="h-6 w-6 text-[#EC4E20] ml-3" />
                <h3 className="text-lg font-medium text-gray-900">
                  {category.name}
                </h3>
              </div>
              <p className="text-gray-600 text-sm">{category.description}</p>
              <button className="mt-4 text-[#EC4E20] hover:text-[#FF9505] text-sm font-medium">
                عرض المزيد ←
              </button>
            </div>;
      })}
      </div>
    </div>;
};