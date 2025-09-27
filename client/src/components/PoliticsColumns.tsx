import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { MapPin, Users, TrendingUp, Globe, Target, Building2, Earth } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

const politicsCategories = [
  {
    id: 951,
    nameAr: 'بلاد الشام',
    nameEn: 'Levant',
    description: 'أخبار من سوريا والأردن ولبنان وفلسطين',
    icon: MapPin,
    route: '/country/levant'
  },
  {
    id: 952,
    nameAr: 'مجلس التعاون الخليجي',
    nameEn: 'GCC',
    description: 'أخبار دول الخليج العربي',
    icon: Building2,
    route: '/country/gcc'
  },
  {
    id: 953,
    nameAr: 'شمال أفريقيا',
    nameEn: 'North Africa',
    description: 'أخبار من المغرب وتونس والجزائر وليبيا',
    icon: Target,
    route: '/country/north-africa'
  },
  {
    id: 954,
    nameAr: 'الجزيرة العربية',
    nameEn: 'Arabia',
    description: 'أخبار من الجزيرة العربية',
    icon: TrendingUp,
    route: '/country/arabia'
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
  const [, setLocation] = useLocation();
  // Use RSS-validated subcategory endpoints instead of filtering all news
  const { data: localPoliticsNews = [] } = useQuery({
    queryKey: ['/api/news/subcategory/951'],
    queryFn: () => fetch('/api/news/subcategory/951?limit=5').then(res => res.json()),
    staleTime: 30000,
  });

  const { data: gulfNews = [] } = useQuery({
    queryKey: ['/api/news/subcategory/952'],
    queryFn: () => fetch('/api/news/subcategory/952?limit=5').then(res => res.json()),
    staleTime: 30000,
  });

  const { data: northAfricaNews = [] } = useQuery({
    queryKey: ['/api/news/subcategory/953'],
    queryFn: () => fetch('/api/news/subcategory/953?limit=5').then(res => res.json()),
    staleTime: 30000,
  });

  const { data: peninsulaNews = [] } = useQuery({
    queryKey: ['/api/news/subcategory/954'],
    queryFn: () => fetch('/api/news/subcategory/954?limit=5').then(res => res.json()),
    staleTime: 30000,
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {politicsCategories.map((category) => {
        const IconComponent = category.icon;
        
        // Get RSS-validated news for each subcategory
        const subcategoryNews = (() => {
          switch (category.id) {
            case '951':
              return localPoliticsNews;
            case '952':
              return gulfNews;
            case '953':
              return northAfricaNews;
            case '954':
              return peninsulaNews;
            default:
              return [];
          }
        })();
        
        // RSS-validated news is already filtered by the backend
        const latestNews = subcategoryNews || [];
        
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
                  <button 
                    key={article.id}
                    onClick={() => {
                      trackEvent('article_click', category.nameEn, article.title);
                      setLocation(`/مقال/${article.id}`);
                    }}
                    className="block w-full text-right text-sm hover:bg-gray-50 p-2 rounded cursor-pointer transition-colors"
                  >
                    <h3 className="font-medium text-gray-900 leading-tight mb-1 line-clamp-2">{article.title}</h3>
                    <p className="text-gray-600 text-xs">{article.source}</p>
                  </button>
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