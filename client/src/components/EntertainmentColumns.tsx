import { 
  Film, 
  Tv, 
  Music, 
  Star, 
  Drama, 
  Palette, 
  PartyPopper, 
  PlayCircle 
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";

const entertainmentCategories = [
  {
    id: 'cinema',
    name: 'السينما',
    nameAr: 'السينما',
    icon: Film,
    description: 'أحدث الأفلام العربية والعالمية والمراجعات السينمائية',

  },
  {
    id: 'tv-shows',
    name: 'المسلسلات',
    nameAr: 'المسلسلات', 
    icon: Tv,
    description: 'المسلسلات العربية والعالمية والدراما التلفزيونية',

  },
  {
    id: 'music',
    name: 'الموسيقى',
    nameAr: 'الموسيقى',
    icon: Music,
    description: 'الأغاني والألبومات الجديدة والحفلات الموسيقية',

  },
  {
    id: 'celebrities',
    name: 'المشاهير',
    nameAr: 'المشاهير',
    icon: Star,
    description: 'أخبار النجوم والمشاهير في الوطن العربي',

  },
  {
    id: 'theater',
    name: 'المسرح',
    nameAr: 'المسرح',
    icon: Drama,
    description: 'العروض المسرحية والمواهب المسرحية العربية',

  },
  {
    id: 'art',
    name: 'الفنون',
    nameAr: 'الفنون',
    icon: Palette,
    description: 'الفنون التشكيلية والمعارض والإبداعات الفنية',

  },
  {
    id: 'festivals',
    name: 'المهرجانات',
    nameAr: 'المهرجانات',
    icon: PartyPopper,
    description: 'المهرجانات الثقافية والفنية في العالم العربي',

  },
  {
    id: 'vod',
    name: 'المشاهدة عند الطلب',
    nameAr: 'المشاهدة عند الطلب',
    icon: PlayCircle,
    description: 'منصات البث المباشر والمحتوى الرقمي',

  }
];

export function EntertainmentColumns() {
  const { data: allNews = [] } = useQuery({
    queryKey: ['/api/news'],
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {entertainmentCategories.map((category) => {
        const IconComponent = category.icon;
        
        const latestNews = Array.isArray(allNews) ? allNews
          .filter((article: any) => article.categoryId === 6)
          .slice(0, 3) : [];
        
        return (
          <div key={category.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center mb-4">
              <IconComponent className="h-6 w-6 text-[#EC4E20] ml-3" />
              <h2 className="text-lg font-semibold text-gray-900">{category.name}</h2>
            </div>
            
            <p className="text-sm text-gray-600 mb-4">{category.description}</p>
            
            <div className="space-y-3">
              {latestNews.length > 0 ? (
                latestNews.map((article: any) => (
                  <a 
                    key={article.id}
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block border-b border-gray-100 pb-3 last:border-0 last:pb-0 hover:bg-gray-50 p-2 rounded transition-colors"
                  >
                    <h3 className="text-sm font-medium text-gray-900 mb-1 line-clamp-2">{article.title}</h3>
                    <p className="text-xs text-gray-500">{article.source}</p>
                  </a>
                ))
              ) : (
                <div className="text-center text-gray-500 py-4">
                  <p className="text-sm">لا توجد أخبار متاحة حالياً</p>
                </div>
              )}
            </div>
            
          </div>
        );
      })}
    </div>
  );
}