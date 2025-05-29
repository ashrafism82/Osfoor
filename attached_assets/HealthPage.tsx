import React from 'react';
import { HeartPulse, Apple, Dumbbell, Brain, Baby, Stethoscope, BoxIcon } from 'lucide-react';
const subCategories = [{
  id: 'nutrition',
  name: 'التغذية',
  description: 'نصائح غذائية وأنظمة صحية',
  icon: Apple
}, {
  id: 'fitness',
  name: 'اللياقة البدنية',
  description: 'تمارين وبرامج رياضية',
  icon: Dumbbell
}, {
  id: 'mental-health',
  name: 'الصحة النفسية',
  description: 'العناية بالصحة النفسية',
  icon: Brain
}, {
  id: 'mother-child',
  name: 'صحة الأم والطفل',
  description: 'رعاية الأم والطفل',
  icon: Baby
}, {
  id: 'medicine',
  name: 'الأدوية والعلاجات',
  description: 'معلومات عن الأدوية والعلاجات',
  icon: BoxIcon
}, {
  id: 'diseases',
  name: 'الأمراض والوقاية',
  description: 'معلومات عن الأمراض وطرق الوقاية',
  icon: HeartPulse
}, {
  id: 'medical-advice',
  name: 'استشارات طبية',
  description: 'نصائح وإرشادات طبية',
  icon: Stethoscope
}, {
  id: 'emergency',
  name: 'الإسعافات الأولية',
  description: 'معلومات عن الإسعافات الأولية',
  icon: BoxIcon
}];
export const HealthPage = () => {
  return <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#EC4E20] mb-2">الصحة</h1>
        <p className="text-gray-600">
          نصائح وإرشادات للحفاظ على صحتك وصحة أسرتك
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