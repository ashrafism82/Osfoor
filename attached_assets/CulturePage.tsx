import React from 'react';
import { Palette, BookOpen, Music, Camera, History, Languages, Landmark, BoxIcon } from 'lucide-react';
const subCategories = [{
  id: 'art',
  name: 'الفنون التشكيلية',
  description: 'معارض ولوحات وأعمال فنية',
  icon: Palette
}, {
  id: 'literature',
  name: 'الأدب',
  description: 'الشعر والقصص والروايات',
  icon: BookOpen
}, {
  id: 'music',
  name: 'الموسيقى',
  description: 'الموسيقى العربية والعالمية',
  icon: Music
}, {
  id: 'theater',
  name: 'المسرح',
  description: 'العروض المسرحية والفعاليات',
  icon: BoxIcon
}, {
  id: 'photography',
  name: 'التصوير',
  description: 'فن التصوير والمعارض',
  icon: Camera
}, {
  id: 'heritage',
  name: 'التراث',
  description: 'التراث العربي والإسلامي',
  icon: History
}, {
  id: 'language',
  name: 'اللغة العربية',
  description: 'دراسات وأبحاث لغوية',
  icon: Languages
}, {
  id: 'museums',
  name: 'المتاحف',
  description: 'المتاحف والمعارض الثقافية',
  icon: Landmark
}];
export const CulturePage = () => {
  return <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#EC4E20] mb-2">الثقافة</h1>
        <p className="text-gray-600">
          استكشف الثقافة العربية والفنون والأدب والتراث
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