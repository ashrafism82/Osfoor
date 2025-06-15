import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { MapPin, Users, TrendingUp, Globe, Target, Building2, Earth } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

const politicsCategories = [
  {
    id: 'levant',
    nameAr: 'بلاد الشام',
    nameEn: 'Levant',
    description: 'أخبار من سوريا والأردن ولبنان وفلسطين',
    icon: MapPin,
    route: '/country/levant'
  },
  {
    id: 'gcc',
    nameAr: 'مجلس التعاون الخليجي',
    nameEn: 'GCC',
    description: 'أخبار دول الخليج العربي',
    icon: Building2,
    route: '/country/gcc'
  },
  {
    id: 'north-africa',
    nameAr: 'شمال أفريقيا',
    nameEn: 'North Africa',
    description: 'أخبار من المغرب وتونس والجزائر وليبيا',
    icon: Target,
    route: '/country/north-africa'
  },
  {
    id: 'egypt',
    nameAr: 'مصر',
    nameEn: 'Egypt',
    description: 'آخر الأخبار من جمهورية مصر العربية',
    icon: TrendingUp,
    route: '/country/egypt'
  },
  {
    id: 'east-africa',
    nameAr: 'شرق أفريقيا',
    nameEn: 'East Africa',
    description: 'أخبار السودان والصومال وجيبوتي',
    icon: Globe,
    route: '/country/east-africa'
  },
  {
    id: 'us',
    nameAr: 'الولايات المتحدة',
    nameEn: 'United States',
    description: 'أخبار الجالية العربية في أمريكا',
    icon: Users,
    route: '/country/usa'
  },
  {
    id: 'europe',
    nameAr: 'أوروبا',
    nameEn: 'Europe',
    description: 'أخبار الجالية العربية في أوروبا',
    icon: MapPin,
    route: '/country/europe'
  },
  {
    id: 'world',
    nameAr: 'العالم',
    nameEn: 'World',
    description: 'أخبار عالمية مترجمة للعربية',
    icon: Earth,
    route: '/country/world'
  }
];



export function PoliticsColumns() {
  const { data: allNews = [] } = useQuery({
    queryKey: ['/api/news'],
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {politicsCategories.map((category) => {
        const IconComponent = category.icon;
        
        // Filter news by subcategory - look for news items that have subcategory_id matching this category
        const subcategoryNews = Array.isArray(allNews) 
          ? allNews.filter((article: any) => article.subcategoryId === category.id)
          : [];
        
        // If no subcategory-specific news, show general politics news but limit to 3
        const latestNews = subcategoryNews.length > 0 
          ? subcategoryNews.slice(0, 3)
          : Array.isArray(allNews) 
            ? allNews.filter((article: any) => article.categoryId === 1 && !article.subcategoryId).slice(0, 3)
            : [];
        
        return (
          <div key={category.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <IconComponent className="h-6 w-6 text-[#EC4E20] ml-3" />
                <h2 className="text-lg font-semibold text-gray-900">{category.nameAr}</h2>
              </div>
            </div>
            
            <div className="space-y-3">
              {latestNews.length > 0 ? (
                latestNews.map((article: any) => (
                  <a 
                    key={article.id}
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-sm hover:bg-gray-50 p-2 rounded cursor-pointer transition-colors"
                    onClick={() => trackEvent('article_click', category.nameEn, article.title)}
                  >
                    <h3 className="font-medium text-gray-900 leading-tight mb-1 line-clamp-2">{article.title}</h3>
                    <p className="text-gray-600 text-xs">{article.source}</p>
                  </a>
                ))
              ) : (
                <div className="space-y-2">
                  <div className="text-sm hover:bg-gray-50 p-2 rounded cursor-pointer transition-colors">
                    <h3 className="font-medium text-gray-900 leading-tight mb-1">أخبار متاحة قريباً</h3>
                    <p className="text-gray-600 text-xs">محتوى إقليمي</p>
                  </div>
                </div>
              )}
            </div>
            

          </div>
        );
      })}
    </div>
  );
}