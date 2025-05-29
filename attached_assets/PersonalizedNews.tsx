import React, { useState } from 'react';
import { PlusCircleIcon, XIcon, SaveIcon, GripIcon, ChevronDownIcon, ChevronUpIcon } from 'lucide-react';
import { newsCategories } from '../utils/data';
interface CategoryPreference {
  id: number;
  name: string;
  isExpanded: boolean;
  sources: string[];
}
export const PersonalizedNews = () => {
  const [selectedCategories, setSelectedCategories] = useState<CategoryPreference[]>([]);
  const [showCategorySelector, setShowCategorySelector] = useState(false);
  const availableCategories = newsCategories.filter(cat => !selectedCategories.find(sc => sc.id === cat.id));
  const toggleCategoryExpansion = (categoryId: number) => {
    setSelectedCategories(prev => prev.map(cat => cat.id === categoryId ? {
      ...cat,
      isExpanded: !cat.isExpanded
    } : cat));
  };
  const addCategory = (category: (typeof newsCategories)[0]) => {
    setSelectedCategories(prev => [...prev, {
      id: category.id,
      name: category.name,
      isExpanded: true,
      sources: category.items.map(item => item.source)
    }]);
    setShowCategorySelector(false);
  };
  const removeCategory = (categoryId: number) => {
    setSelectedCategories(prev => prev.filter(cat => cat.id !== categoryId));
  };
  const removeSource = (categoryId: number, source: string) => {
    setSelectedCategories(prev => prev.map(cat => cat.id === categoryId ? {
      ...cat,
      sources: cat.sources.filter(s => s !== source)
    } : cat));
  };
  const addSource = (categoryId: number, source: string) => {
    setSelectedCategories(prev => prev.map(cat => cat.id === categoryId ? {
      ...cat,
      sources: [...cat.sources, source]
    } : cat));
  };
  return <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-[#EC4E20]">تخصيص الأخبار</h1>
        <button onClick={() => console.log('Saving preferences...')} className="flex items-center px-4 py-2 bg-[#EC4E20] text-white rounded-md hover:bg-[#FF9505] transition-colors">
          <SaveIcon className="h-5 w-5 ml-2" />
          حفظ التفضيلات
        </button>
      </div>
      {/* Category Management */}
      <div className="space-y-4">
        {selectedCategories.map(category => <div key={category.id} className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <GripIcon className="h-5 w-5 text-gray-400 mr-2" />
                <h3 className="text-lg font-medium text-[#EC4E20]">
                  {category.name}
                </h3>
              </div>
              <div className="flex items-center space-x-2 space-x-reverse">
                <button onClick={() => toggleCategoryExpansion(category.id)} className="p-2 text-gray-500 hover:text-[#EC4E20]">
                  {category.isExpanded ? <ChevronUpIcon className="h-5 w-5" /> : <ChevronDownIcon className="h-5 w-5" />}
                </button>
                <button onClick={() => removeCategory(category.id)} className="p-2 text-gray-500 hover:text-[#EC4E20]">
                  <XIcon className="h-5 w-5" />
                </button>
              </div>
            </div>
            {/* Sources Management */}
            {category.isExpanded && <div className="mt-4 space-y-3">
                <div className="flex flex-wrap gap-2">
                  {category.sources.map(source => <div key={source} className="flex items-center bg-gray-100 px-3 py-1.5 rounded-full">
                      <span className="text-sm text-gray-700">{source}</span>
                      <button onClick={() => removeSource(category.id, source)} className="ml-2 text-gray-400 hover:text-[#EC4E20]">
                        <XIcon className="h-4 w-4" />
                      </button>
                    </div>)}
                </div>
                {/* Available Sources */}
                <div className="mt-4">
                  <h4 className="text-sm font-medium text-gray-500 mb-2">
                    المصادر المتاحة
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {newsCategories.find(c => c.id === category.id)?.items.map(item => item.source).filter(source => !category.sources.includes(source)).map(source => <button key={source} onClick={() => addSource(category.id, source)} className="text-sm px-3 py-1.5 rounded-full border border-dashed border-gray-300 text-gray-600 hover:border-[#EC4E20] hover:text-[#EC4E20]">
                          {source}
                        </button>)}
                  </div>
                </div>
              </div>}
          </div>)}
      </div>
      {/* Add Category Button */}
      <div className="mt-6">
        <button onClick={() => setShowCategorySelector(true)} className="flex items-center text-[#EC4E20] hover:text-[#FF9505]">
          <PlusCircleIcon className="h-5 w-5 ml-2" />
          إضافة فئة جديدة
        </button>
        {/* Category Selector Modal */}
        {showCategorySelector && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-[#EC4E20]">اختر فئة</h2>
                <button onClick={() => setShowCategorySelector(false)} className="text-gray-400 hover:text-[#EC4E20]">
                  <XIcon className="h-6 w-6" />
                </button>
              </div>
              <div className="space-y-2">
                {availableCategories.map(category => <button key={category.id} onClick={() => addCategory(category)} className="w-full text-right px-4 py-3 rounded-md hover:bg-gray-50 text-gray-700 hover:text-[#EC4E20]">
                    {category.name}
                  </button>)}
              </div>
            </div>
          </div>}
      </div>
    </div>;
};