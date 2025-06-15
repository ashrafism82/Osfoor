import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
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
  const { data: allNews = [] } = useQuery({
    queryKey: ['/api/news'],
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {politicsCategories.map((category) => {
        const IconComponent = category.icon;
        
        // Filter news by subcategory and implement balanced source distribution
        const subcategoryNews = Array.isArray(allNews) 
          ? allNews.filter((article: any) => article.subcategoryId === category.id)
          : [];
        
        // Algorithm: Distribute articles across different RSS sources for diversity
        const getBalancedNews = (articles: any[], maxArticles = 5) => {
          if (articles.length === 0) return [];
          
          // Group articles by source
          const sourceGroups = articles.reduce((groups: any, article: any) => {
            const source = article.source || 'unknown';
            if (!groups[source]) groups[source] = [];
            groups[source].push(article);
            return groups;
          }, {});
          
          const sources = Object.keys(sourceGroups);
          const result: any[] = [];
          let sourceIndex = 0;
          
          // Round-robin distribution across sources
          while (result.length < maxArticles && result.length < articles.length) {
            const currentSource = sources[sourceIndex % sources.length];
            const sourceArticles = sourceGroups[currentSource];
            
            // Find next available article from this source
            const availableArticle = sourceArticles.find((article: any) => 
              !result.some((selected: any) => selected.id === article.id)
            );
            
            if (availableArticle) {
              result.push(availableArticle);
            }
            
            sourceIndex++;
            
            // Prevent infinite loop if no more articles available
            if (sourceIndex > sources.length * maxArticles) break;
          }
          
          return result;
        };
        
        const latestNews = subcategoryNews.length > 0 
          ? getBalancedNews(subcategoryNews, 5)
          : Array.isArray(allNews) 
            ? getBalancedNews(allNews.filter((article: any) => article.categoryId === 1 && !article.subcategoryId), 5)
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