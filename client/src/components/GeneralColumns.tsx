import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Clock, MapPin, Users, TrendingUp, Globe, Target, Building2, Earth } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

const generalCategories = [
  {
    id: 'levant',
    nameAr: 'بلاد الشام',
    nameEn: 'Levant',
    description: 'أخبار من سوريا والأردن ولبنان وفلسطين',
    icon: MapPin,
    color: 'from-blue-500 to-purple-600',
    route: '/country/levant'
  },
  {
    id: 'gcc',
    nameAr: 'مجلس التعاون الخليجي',
    nameEn: 'GCC',
    description: 'أخبار دول الخليج العربي',
    icon: Building2,
    color: 'from-green-500 to-teal-600',
    route: '/country/gcc'
  },
  {
    id: 'north-africa',
    nameAr: 'شمال أفريقيا',
    nameEn: 'North Africa',
    description: 'أخبار من المغرب وتونس والجزائر وليبيا',
    icon: Target,
    color: 'from-orange-500 to-red-600',
    route: '/country/north-africa'
  },
  {
    id: 'egypt',
    nameAr: 'مصر',
    nameEn: 'Egypt',
    description: 'آخر الأخبار من جمهورية مصر العربية',
    icon: TrendingUp,
    color: 'from-yellow-500 to-orange-600',
    route: '/country/egypt'
  },
  {
    id: 'east-africa',
    nameAr: 'شرق أفريقيا',
    nameEn: 'East Africa',
    description: 'أخبار السودان والصومال وجيبوتي',
    icon: Globe,
    color: 'from-purple-500 to-pink-600',
    route: '/country/east-africa'
  },
  {
    id: 'us',
    nameAr: 'الولايات المتحدة',
    nameEn: 'United States',
    description: 'أخبار الجالية العربية في أمريكا',
    icon: Users,
    color: 'from-blue-600 to-indigo-700',
    route: '/country/usa'
  },
  {
    id: 'europe',
    nameAr: 'أوروبا',
    nameEn: 'Europe',
    description: 'أخبار الجالية العربية في أوروبا',
    icon: MapPin,
    color: 'from-gray-600 to-blue-700',
    route: '/country/europe'
  },
  {
    id: 'world',
    nameAr: 'العالم',
    nameEn: 'World',
    description: 'أخبار عالمية مترجمة للعربية',
    icon: Earth,
    color: 'from-teal-500 to-green-600',
    route: '/country/world'
  }
];

interface NewsItem {
  id: number;
  title: string;
  content: string | null;
  excerpt: string | null;
  url: string;
  source: string | null;
  author: string | null;
  publishedAt: Date | null;
  categoryId: number | null;
  countryId: number | null;
  imageUrl: string | null;
  tags: string[] | null;
  isActive: boolean | null;
  views: number | null;
  createdAt: Date | null;
}

export function GeneralColumns() {
  const { data: news = [] } = useQuery<NewsItem[]>({
    queryKey: ['/api/news'],
  });

  // Get the latest 3 news items for preview
  const latestNews = news.slice(0, 3);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {generalCategories.map((category) => {
        const IconComponent = category.icon;

        return (
          <div key={category.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden">
            {/* Category Header */}
            <div className={`bg-gradient-to-br ${category.color} p-6 text-white`}>
              <div className="flex items-center justify-between mb-3">
                <IconComponent className="h-8 w-8" />
                <div className="text-right">
                  <div className="text-xs opacity-80">منطقة</div>
                  <div className="text-sm font-medium">{category.nameEn}</div>
                </div>
              </div>
              <h3 className="text-xl font-bold mb-2">{category.nameAr}</h3>
              <p className="text-sm opacity-90">{category.description}</p>
            </div>

            {/* News Preview */}
            <div className="p-4">
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                <Clock className="h-4 w-4 ml-2 text-gray-500" />
                آخر الأخبار
              </h4>
              
              {latestNews.length > 0 ? (
                <div className="space-y-3">
                  {latestNews.map((newsItem, index) => (
                    <div key={index} className="border-b border-gray-100 pb-2 last:border-b-0">
                      <h5 className="text-sm font-medium text-gray-900 line-clamp-2 mb-1">
                        {newsItem.title}
                      </h5>
                      <div className="flex items-center text-xs text-gray-500">
                        <span>{newsItem.source || 'مصدر غير محدد'}</span>
                        <span className="mx-1">•</span>
                        <span>{newsItem.views || 0} مشاهدة</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <div className="text-gray-400 text-sm">لا توجد أخبار متاحة</div>
                </div>
              )}

              {/* Learn More Button */}
              <div className="mt-4 pt-3 border-t border-gray-100">
                <Link 
                  to={category.route}
                  className="text-sm text-[#EC4E20] hover:text-[#d63e16] font-medium transition-colors"
                  onClick={() => trackEvent('learn_more_click', category.nameEn)}
                >
                  تعلم المزيد ←
                </Link>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}