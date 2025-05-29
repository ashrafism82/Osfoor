import React, { useState } from 'react';
import { SearchIcon, FilterIcon, ChevronDownIcon, ChevronUpIcon } from 'lucide-react';
import { SearchFilters } from './SearchFilters';
import { SearchResultCard } from './SearchResultCard';
import { LoadingSpinner } from './LoadingSpinner';
export const SearchResultsPage = () => {
  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [query, setQuery] = useState('');
  // Mock search results
  const results = [{
    id: 1,
    type: 'news',
    title: 'قمة عربية تناقش التحديات الاقتصادية في المنطقة',
    excerpt: 'انطلقت اليوم في العاصمة الرياض القمة العربية لمناقشة التحديات الاقتصادية التي تواجه المنطقة...',
    source: 'الجزيرة',
    date: '2024-02-20',
    category: 'أخبار عاجلة',
    image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=500&h=300&fit=crop'
  }, {
    id: 2,
    type: 'video',
    title: 'تقرير خاص: مستقبل الطاقة المتجددة في العالم العربي',
    excerpt: 'استكشاف شامل لمشاريع الطاقة المتجددة في المنطقة العربية وتأثيرها على الاقتصاد...',
    source: 'العربية',
    date: '2024-02-19',
    category: 'تكنولوجيا',
    views: '15K',
    duration: '12:45',
    thumbnail: 'https://images.unsplash.com/photo-1509390836518-5c8f2add894f?w=500&h=300&fit=crop'
  }, {
    id: 3,
    type: 'article',
    title: 'دراسة: تزايد الاهتمام بالتكنولوجيا المالية في الشرق الأوسط',
    excerpt: 'كشفت دراسة حديثة عن نمو كبير في قطاع التكنولوجيا المالية في منطقة الشرق الأوسط...',
    source: 'الاقتصادية',
    date: '2024-02-18',
    category: 'أعمال',
    readTime: '5 دقائق'
  }];
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => setIsLoading(false), 1000);
  };
  return <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Search Header */}
      <div className="mb-8">
        <form onSubmit={handleSearch} className="flex gap-4 mb-4">
          <div className="relative flex-1">
            <input type="text" value={query} onChange={e => setQuery(e.target.value)} placeholder="ابحث عن الأخبار، المقالات، والمواضيع..." className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent" />
            <SearchIcon className="absolute right-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          </div>
          <button type="button" onClick={() => setShowFilters(!showFilters)} className="px-4 py-2 border border-gray-300 rounded-md text-gray-600 hover:text-[#EC4E20] flex items-center">
            <FilterIcon className="h-5 w-5 ml-2" />
            تصفية
            {showFilters ? <ChevronUpIcon className="h-4 w-4 mr-1" /> : <ChevronDownIcon className="h-4 w-4 mr-1" />}
          </button>
          <button type="submit" className="px-6 py-2 bg-[#EC4E20] text-white rounded-md hover:bg-[#FF9505]">
            بحث
          </button>
        </form>
        {showFilters && <SearchFilters />}
        <div className="flex justify-between items-center text-sm text-gray-600">
          <p>حوالي 1,234 نتيجة</p>
          <div className="flex items-center gap-2">
            <span>ترتيب حسب:</span>
            <select className="border-0 bg-transparent focus:outline-none text-[#EC4E20]">
              <option value="relevance">الأكثر صلة</option>
              <option value="date">الأحدث</option>
              <option value="views">الأكثر مشاهدة</option>
            </select>
          </div>
        </div>
      </div>
      {/* Search Results */}
      {isLoading ? <LoadingSpinner /> : <div className="space-y-6">
          {results.map(result => <SearchResultCard key={result.id} result={result} />)}
        </div>}
      {/* Pagination */}
      <div className="mt-8 flex justify-center">
        <nav className="flex items-center gap-2">
          <button className="px-4 py-2 border border-gray-300 rounded-md text-gray-600 hover:text-[#EC4E20]">
            السابق
          </button>
          <button className="px-4 py-2 bg-[#EC4E20] text-white rounded-md">
            1
          </button>
          <button className="px-4 py-2 border border-gray-300 rounded-md text-gray-600 hover:text-[#EC4E20]">
            2
          </button>
          <button className="px-4 py-2 border border-gray-300 rounded-md text-gray-600 hover:text-[#EC4E20]">
            3
          </button>
          <button className="px-4 py-2 border border-gray-300 rounded-md text-gray-600 hover:text-[#EC4E20]">
            التالي
          </button>
        </nav>
      </div>
    </div>;
};