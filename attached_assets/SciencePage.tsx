import React from 'react';
import { FlaskConical, Atom, Brain, Laptop, Leaf, HeartPulse, Database, BoxIcon } from 'lucide-react';
const subCategories = [{
  id: 'research',
  name: 'البحث العلمي',
  description: 'أحدث الأبحاث والاكتشافات العلمية',
  icon: FlaskConical
}, {
  id: 'physics',
  name: 'الفيزياء',
  description: 'نظريات وتطبيقات علم الفيزياء',
  icon: Atom
}, {
  id: 'neuroscience',
  name: 'علوم الدماغ',
  description: 'دراسات في علم الأعصاب والدماغ',
  icon: Brain
}, {
  id: 'astronomy',
  name: 'علم الفلك',
  description: 'اكتشافات الفضاء والكون',
  icon: BoxIcon
}, {
  id: 'technology',
  name: 'التكنولوجيا',
  description: 'التقنيات الحديثة والابتكارات',
  icon: Laptop
}, {
  id: 'biology',
  name: 'علم الأحياء',
  description: 'دراسات في علوم الحياة',
  icon: Leaf
}, {
  id: 'medicine',
  name: 'الطب',
  description: 'التقدم في العلوم الطبية',
  icon: HeartPulse
}, {
  id: 'ai',
  name: 'الذكاء الاصطناعي',
  description: 'تطورات الذكاء الاصطناعي',
  icon: Database
}];
export const SciencePage = () => {
  return <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#EC4E20] mb-2">العلوم</h1>
        <p className="text-gray-600">
          آخر الاكتشافات والتطورات في مجالات العلوم المختلفة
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