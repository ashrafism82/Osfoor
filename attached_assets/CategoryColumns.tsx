import React, { Component } from 'react';
import { newsCategories } from '../utils/data';
import { Newspaper, Laptop, Film, LineChart, Book, Heart, Landmark, Youtube, X, Tag, Globe, FlaskConical, Trophy } from 'lucide-react';
export const CategoryColumns = () => {
  const getCategoryIcon = categoryName => {
    const icons = {
      'أخبار عاجلة': Newspaper,
      رياضة: Trophy,
      تكنولوجيا: Laptop,
      ترفيه: Film,
      أعمال: LineChart,
      دين: Book,
      علوم: FlaskConical,
      صحة: Heart,
      ثقافة: Landmark,
      يوتيوب: Youtube,
      تويتر: X,
      عروض: Tag
    };
    const IconComponent = icons[categoryName] || Newspaper;
    return categoryName === 'رياضة' ? <IconComponent className="ml-2 h-6 w-6" /> : categoryName === 'تويتر' ? <IconComponent className="ml-2 h-4 w-4 stroke-[2.5px]" /> : <IconComponent className="ml-2 h-5 w-5" />;
  };
  const renderSourceWithFavicon = (source: string) => {
    return <div className="flex items-center text-sm text-gray-500 mt-1">
        <Globe className="h-3 w-3 ml-1" />
        <span>{source}</span>
      </div>;
  };
  const renderCategoryContent = category => {
    if (category.name === 'يوتيوب') {
      return <ul className="space-y-4">
          {category.items.map(item => <li key={item.id} className="border-b pb-3 last:border-0">
              <a href={item.url} className="block hover:text-blue-600">
                <div className="relative mb-2">
                  <img src={item.thumbnail} alt={item.title} className="w-full h-32 object-cover rounded-md" />
                  <span className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded">
                    {item.views}
                  </span>
                </div>
                <h3 className="font-medium">{item.title}</h3>
                {renderSourceWithFavicon(item.source)}
              </a>
            </li>)}
        </ul>;
    }
    if (category.name === 'تويتر') {
      return <ul className="space-y-4">
          {category.items.map(item => <li key={item.id} className="border-b pb-3 last:border-0">
              <a href={item.url} className="block hover:text-blue-600">
                <div className="flex items-start space-x-3 space-x-reverse">
                  <img src={item.profileImage} alt={item.author} className="w-10 h-10 rounded-full" />
                  <div>
                    <h3 className="font-medium">{item.author}</h3>
                    <p className="text-sm text-gray-600 mt-1">{item.text}</p>
                    <p className="text-sm text-gray-500 mt-2">
                      {item.engagement}
                    </p>
                  </div>
                </div>
              </a>
            </li>)}
        </ul>;
    }
    if (category.name === 'عروض') {
      return <ul className="space-y-4">
          {category.items.map(item => <li key={item.id} className="border-b pb-3 last:border-0">
              <a href={item.url} className="block hover:text-blue-600">
                <h3 className="font-medium">{item.title}</h3>
                <div className="flex items-center mt-2 space-x-3 space-x-reverse">
                  {item.originalPrice && <span className="text-gray-500 line-through text-sm">
                      {item.originalPrice}
                    </span>}
                  {item.discountedPrice && <span className="text-green-600 font-bold">
                      {item.discountedPrice}
                    </span>}
                  {item.discountPercentage && <span className="text-green-600 font-bold">
                      خصم {item.discountPercentage}
                    </span>}
                </div>
                <div className="flex justify-between items-center mt-2">
                  {renderSourceWithFavicon(item.source)}
                  <p className="text-sm text-red-500">{item.expiryDate}</p>
                </div>
              </a>
            </li>)}
        </ul>;
    }
    return <ul className="space-y-4">
        {category.items.map(item => <li key={item.id} className="border-b pb-3 last:border-0">
            <a href={item.url} className="block hover:text-blue-600">
              <h3 className="font-medium">{item.title}</h3>
              {renderSourceWithFavicon(item.source)}
            </a>
          </li>)}
      </ul>;
  };
  return <div className="space-y-12">
      <div>
        <h2 className="text-2xl font-bold mb-6 text-[#EC4E20] border-b pb-2">
          الفئات الرئيسية
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {newsCategories.map(category => <div key={category.id} className="bg-white rounded-lg shadow p-4">
              <h2 className="text-xl font-bold mb-4 text-[#EC4E20] border-b pb-2 flex items-center">
                {getCategoryIcon(category.name)}
                {category.name}
              </h2>
              {renderCategoryContent(category)}
              <button onClick={() => window.dispatchEvent(new CustomEvent('selectCategory', {
            detail: category.name
          }))} className="w-full mt-4 text-center text-sm text-[#EC4E20] hover:text-[#FF9505] transition-colors">
                عرض المزيد
              </button>
            </div>)}
        </div>
      </div>
    </div>;
};