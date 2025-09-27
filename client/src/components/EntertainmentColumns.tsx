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
import { useLocation } from 'wouter';

const entertainmentCategories = [
  {
    id: '971',
    name: 'السينما',
    nameAr: 'السينما',
    icon: Film,
    description: 'أحدث الأفلام العربية والعالمية والمراجعات السينمائية',
  },
  {
    id: '972',
    name: 'الموسيقى',
    nameAr: 'الموسيقى',
    icon: Music,
    description: 'الأغاني والألبومات الجديدة والحفلات الموسيقية',
  },
  {
    id: '973',
    name: 'المشاهير',
    nameAr: 'المشاهير',
    icon: Star,
    description: 'أخبار النجوم والمشاهير في الوطن العربي',
  },
  {
    id: '974',
    name: 'التلفزيون',
    nameAr: 'التلفزيون', 
    icon: Tv,
    description: 'المسلسلات العربية والعالمية والدراما التلفزيونية',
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
  const [, setLocation] = useLocation();
  // Use RSS-validated subcategory endpoints
  const { data: cinemaNews = [] } = useQuery({
    queryKey: ['/api/news/subcategory/971'],
    queryFn: () => fetch('/api/news/subcategory/971?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  const { data: musicNews = [] } = useQuery({
    queryKey: ['/api/news/subcategory/972'],
    queryFn: () => fetch('/api/news/subcategory/972?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  const { data: celebritiesNews = [] } = useQuery({
    queryKey: ['/api/news/subcategory/973'],
    queryFn: () => fetch('/api/news/subcategory/973?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  const { data: tvNews = [] } = useQuery({
    queryKey: ['/api/news/subcategory/974'],
    queryFn: () => fetch('/api/news/subcategory/974?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {entertainmentCategories.map((category) => {
        const IconComponent = category.icon;
        
        // Get RSS-validated news for each subcategory
        const latestNews = (() => {
          switch (category.id) {
            case '971':
              return cinemaNews;
            case '972':
              return musicNews;
            case '973':
              return celebritiesNews;
            case '974':
              return tvNews;
            default:
              return [];
          }
        })();
        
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
                  <button 
                    key={article.id}
                    onClick={() => setLocation(`/مقال/${article.id}`)}
                    className="block w-full text-right border-b border-gray-100 pb-3 last:border-0 last:pb-0 hover:bg-gray-50 p-2 rounded transition-colors"
                  >
                    <h3 className="text-sm font-medium text-gray-900 mb-1 line-clamp-2">{article.title}</h3>
                    <p className="text-xs text-gray-500">{article.source}</p>
                  </button>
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