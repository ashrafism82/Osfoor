import { 
  AlertCircle, 
  Trophy, 
  Laptop, 
  Film, 
  Briefcase, 
  Youtube, 
  Twitter,
  Star,
  Play,
  Eye
} from "lucide-react";

// Custom X (Twitter) Logo Component
const XLogo = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    className={className}
    fill="currentColor"
  >
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);
import { trackEvent } from "@/lib/analytics";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { LiveArabiaTooltip } from "./LiveArabiaTooltip";

// Icon mapping for categories
const iconMap: Record<string, any> = {
  'politics': AlertCircle,
  'news': AlertCircle,
  'breaking': AlertCircle,
  'sports': Trophy,
  'technology': Laptop,
  'entertainment': Film,
  'business': Briefcase,
  'religion': Star,
  'science': Laptop,
  'health': AlertCircle,
  'culture': Film,
  'youtube': Youtube,
  'twitter': XLogo,
  'sponsored': Star
};

// Homepage specific categories as per specification - will be replaced by API data
const fallbackCategories = [
  {
    id: 'politics',
    nameAr: 'سياسة',
    nameEn: 'Politics',
    icon: AlertCircle,
    categoryId: 1,
    description: 'الأخبار السياسية والحكومية',
    subcategories: ['Politics', 'Sports', 'Technology', 'Entertainment', 'Business', 'Religion', 'Science', 'Health', 'Culture', 'Youtube', 'Twitter', 'Sponsored By']
  },
  {
    id: 'sports',
    nameAr: 'رياضة',
    nameEn: 'Sports', 
    icon: Trophy,
    categoryId: 2,
    description: 'أحدث الأخبار الرياضية والبطولات',
    subcategories: ['Politics', 'Sports', 'Technology', 'Entertainment', 'Business', 'Religion', 'Science', 'Health', 'Culture', 'Youtube', 'Twitter', 'Sponsored By']
  },
  {
    id: 'technology',
    nameAr: 'تكنولوجيا',
    nameEn: 'Technology',
    icon: Laptop,
    categoryId: 3,
    description: 'التطورات التقنية والرقمية',
    subcategories: ['الذكاء الاصطناعي', 'الهواتف المحمولة', 'الإنترنت', 'الألعاب']
  },
  {
    id: 'business',
    nameAr: 'أعمال',
    nameEn: 'Business',
    icon: Briefcase,
    categoryId: 4,
    description: 'الأخبار الاقتصادية والتجارية',
    subcategories: ['الأسواق', 'الاقتصاد', 'الشركات الناشئة', 'الطاقة']
  },
  {
    id: 'entertainment',
    nameAr: 'ترفيه',
    nameEn: 'Entertainment',
    icon: Film,
    categoryId: 6,
    description: 'أخبار الترفيه والفن',
    subcategories: ['الأفلام', 'الموسيقى', 'المشاهير', 'التلفزيون']
  },
  {
    id: 'youtube',
    nameAr: 'يوتيوب',
    nameEn: 'YouTube',
    icon: Youtube,
    categoryId: null,
    description: 'أحدث المقاطع المرئية',
    subcategories: ['Politics', 'Sports', 'Technology', 'Entertainment', 'Business', 'Religion', 'Science', 'Health', 'Culture', 'Youtube', 'Twitter', 'Sponsored By']
  },
  {
    id: 'twitter',
    nameAr: 'تويتر',
    nameEn: 'Twitter',
    icon: Twitter,
    categoryId: null,
    description: 'الترندات والتغريدات الرائجة',
    subcategories: ['هاشتاغات رائجة', 'حسابات موصى بها', 'تغريدات ترندي', 'أخبار عاجلة', 'نقاشات', 'آراء', 'تحليلات', 'تفاعل']
  },
  {
    id: 'sponsored',
    nameAr: 'مدفوع',
    nameEn: 'Sponsored By',
    icon: Star,
    categoryId: null,
    description: 'المحتوى المدفوع والرعايات',
    subcategories: ['إعلانات', 'محتوى مدفوع', 'رعايات', 'شراكات', 'عروض خاصة', 'منتجات', 'خدمات', 'فعاليات']
  }
];

interface PageSettings {
  id: number;
  pageId: string;
  name: string;
  path: string;
  categories: any[];
  createdAt: string;
  updatedAt: string;
}

export function CategoryColumns() {
  // Fetch homepage page settings from admin
  const { data: pageSettings, isLoading: pageSettingsLoading, error } = useQuery<PageSettings>({
    queryKey: ['/api/page-settings/main'],
  });

  // Fetch category-specific news using NewsBeat Protocol rollup endpoints
  const { data: politicsNews = [], isLoading: politicsLoading } = useQuery({
    queryKey: ['/api/news/category/1/rollup'],
    queryFn: () => fetch('/api/news/category/1/rollup?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  const { data: sportsNews = [], isLoading: sportsLoading } = useQuery({
    queryKey: ['/api/news/category/2/rollup'],
    queryFn: () => fetch('/api/news/category/2/rollup?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  const { data: technologyNews = [], isLoading: technologyLoading } = useQuery({
    queryKey: ['/api/news/category/3/rollup'],
    queryFn: () => fetch('/api/news/category/3/rollup?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  const { data: businessNews = [], isLoading: businessLoading } = useQuery({
    queryKey: ['/api/news/category/4/rollup'],
    queryFn: () => fetch('/api/news/category/4/rollup?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  const { data: entertainmentNews = [], isLoading: entertainmentLoading } = useQuery({
    queryKey: ['/api/news/category/6/rollup'],
    queryFn: () => fetch('/api/news/category/6/rollup?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  const { data: healthNews = [], isLoading: healthLoading } = useQuery({
    queryKey: ['/api/news/category/5/rollup'],
    queryFn: () => fetch('/api/news/category/5/rollup?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  const { data: scienceNews = [], isLoading: scienceLoading } = useQuery({
    queryKey: ['/api/news/category/8/rollup'],
    queryFn: () => fetch('/api/news/category/8/rollup?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  const { data: cultureNews = [], isLoading: cultureLoading } = useQuery({
    queryKey: ['/api/news/category/9/rollup'],
    queryFn: () => fetch('/api/news/category/9/rollup?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  const { data: religionNews = [], isLoading: religionLoading } = useQuery({
    queryKey: ['/api/news/category/7/rollup'],
    queryFn: () => fetch('/api/news/category/7/rollup?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  // YouTube trending videos query - matches YouTube page
  const { data: youtubeTrending = [], isLoading: youtubeLoading } = useQuery({
    queryKey: ['/api/youtube/trending-videos'],
    queryFn: async () => {
      try {
        const response = await fetch('/api/youtube/trending-videos?limit=3');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
      } catch (error) {
        console.warn('YouTube API endpoint unavailable, returning empty array');
        return [];
      }
    },
    staleTime: 60000, // Cache for 1 minute
    retry: false, // Don't retry failed requests
  });

  // Twitter trending tweets query - matches Twitter page
  const { data: twitterTrending = [], isLoading: twitterLoading } = useQuery({
    queryKey: ['/api/twitter/tweets'],
    queryFn: async () => {
      try {
        const response = await fetch('/api/twitter/tweets?limit=3');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
      } catch (error) {
        console.warn('Twitter API endpoint unavailable, returning empty array');
        return [];
      }
    },
    staleTime: 60000, // Cache for 1 minute
    retry: false, // Don't retry failed requests
  });

  const newsLoading = politicsLoading || sportsLoading || technologyLoading || businessLoading || 
                     entertainmentLoading || healthLoading || scienceLoading || cultureLoading || religionLoading || youtubeLoading || twitterLoading;

  // Show loading state while data is being fetched
  if (pageSettingsLoading || newsLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div key={i} className="bg-white rounded-lg shadow-sm p-6 animate-pulse">
            <div className="h-6 bg-gray-200 rounded mb-4"></div>
            <div className="h-4 bg-gray-200 rounded mb-2"></div>
            <div className="h-4 bg-gray-200 rounded mb-2"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  // Show error state if data fetch failed
  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500">
          <p>حدث خطأ في تحميل البيانات</p>
          <p className="text-sm mt-2">يرجى المحاولة مرة أخرى</p>
        </div>
      </div>
    );
  }

  // Use only authentic data from API with proper type safety
  const displayCategories = (pageSettings?.categories || []) as any[];

  // Debug log to check data structure
  console.log('Page settings categories:', displayCategories);

  // If no categories are available, show empty state
  if (!displayCategories || displayCategories.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500">
          <p>لا توجد أقسام متاحة حالياً</p>
          <p className="text-sm mt-2">يرجى المحاولة مرة أخرى لاحقاً</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {displayCategories
        .sort((a: any, b: any) => (a.order || 0) - (b.order || 0))
        .filter((cat: any) => cat.isActive !== false)
        .map((category: any) => {
        const IconComponent = iconMap[category.id] || AlertCircle;
        
        return (
          <div key={category.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <IconComponent className="h-6 w-6 text-[#EC4E20] ml-3" />
                <h2 className="text-lg font-semibold text-gray-900">{category.name}</h2>
              </div>
              {category.id === 'sponsored' && (
                <span className="text-xs bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full font-medium">
                  مدفوع
                </span>
              )}
            </div>
            

            
            <div className="space-y-3">
              {(() => {
                // Get category-specific news from NewsBeat Protocol RSS feeds
                const categoryNews = (() => {
                  switch (category.id) {
                    case 'politics':
                    case 'news':
                      return politicsNews;
                    case 'sports':
                      return sportsNews;
                    case 'technology':
                      return technologyNews;
                    case 'business':
                      return businessNews;
                    case 'entertainment':
                      return entertainmentNews;
                    case 'health':
                      return healthNews;
                    case 'science':
                      return scienceNews;
                    case 'culture':
                      return cultureNews;
                    case 'religion':
                      return religionNews;
                    default:
                      return [];
                  }
                })();



                if (category.id === 'youtube') {
                  return youtubeTrending.length > 0 ? (
                    youtubeTrending.slice(0, 3).map((video: any) => (
                      <a 
                        key={video.videoId}
                        href={video.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-sm hover:bg-gray-50 p-2 rounded cursor-pointer transition-colors"
                        onClick={() => trackEvent('youtube_video_click', 'homepage', video.title)}
                      >
                        <div className="flex gap-3 mb-2">
                          <div className="relative flex-shrink-0">
                            <img 
                              src={video.thumbnail} 
                              alt={video.title}
                              className="w-16 h-12 object-cover rounded"
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                              <Play className="w-4 h-4 text-white drop-shadow-lg" fill="white" />
                            </div>
                            <div className="absolute bottom-0 right-0 bg-black bg-opacity-75 text-white text-xs px-1 rounded-sm">
                              {video.duration}
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-gray-900 leading-tight line-clamp-2 mb-1">
                              {video.titleAr || video.title}
                            </h3>
                            <p className="text-gray-600 text-xs mb-1">{video.channelName}</p>
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <div className="flex items-center gap-1">
                                <Eye className="w-3 h-3" />
                                <span>{video.views}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </a>
                    ))
                  ) : (
                    <div className="text-sm p-2">
                      <p className="text-gray-500 text-xs">لا توجد فيديوهات متاحة حالياً</p>
                    </div>
                  );
                }

                if (category.id === 'twitter') {
                  return twitterTrending.length > 0 ? (
                    twitterTrending.slice(0, 3).map((tweet: any) => (
                      <a 
                        key={tweet.id}
                        href={tweet.tweetUrl || `https://twitter.com/${tweet.handle}/status/${tweet.tweetId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-sm hover:bg-gray-50 p-2 rounded cursor-pointer transition-colors"
                        onClick={() => trackEvent('twitter_tweet_click', 'homepage', tweet.content)}
                      >
                        <div className="flex gap-3 mb-2">
                          <div className="flex-shrink-0">
                            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                              {tweet.username.charAt(0)}
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-medium text-gray-900 text-xs truncate">
                                {tweet.username}
                              </h3>
                              <span className="text-gray-500 text-xs">@{tweet.handle}</span>
                            </div>
                            <p className="text-gray-700 text-xs leading-tight line-clamp-2 mb-1">
                              {tweet.contentAr || tweet.content}
                            </p>
                            <div className="flex items-center gap-3 text-xs text-gray-500">
                              <span>❤️ {tweet.likeCount || 0}</span>
                              <span>🔄 {tweet.retweetCount || 0}</span>
                            </div>
                          </div>
                        </div>
                      </a>
                    ))
                  ) : (
                    <div className="text-sm p-2">
                      <p className="text-gray-500 text-xs">لا توجد تغريدات متاحة حالياً</p>
                    </div>
                  );
                }

                if (category.id === 'sponsored') {
                  return (
                    <>
                      <div className="text-sm hover:bg-gray-50 p-2 rounded cursor-pointer transition-colors">
                        <h3 className="font-medium text-gray-900 leading-tight mb-1">محتوى ترويجي مميز</h3>
                        <p className="text-gray-600 text-xs">عروض خاصة</p>
                      </div>
                      <div className="text-sm hover:bg-gray-50 p-2 rounded cursor-pointer transition-colors">
                        <h3 className="font-medium text-gray-900 leading-tight mb-1">شراكات إعلانية</h3>
                        <p className="text-gray-600 text-xs">محتوى مدفوع</p>
                      </div>
                    </>
                  );
                }

                // Display real news articles for other categories with LiveArabia Protocol support
                return categoryNews.length > 0 ? (
                  categoryNews.map((article: any) => {
                    // Check if this is a translated English article (LiveArabia Protocol)
                    const isTranslated = article.isTranslated === true && article.originalLanguage === 'en';
                    
                    const articleElement = (
                      <a 
                        key={article.id}
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-sm hover:bg-gray-50 p-2 rounded cursor-pointer transition-colors"
                        onClick={() => trackEvent('article_click', category.nameEn || category.name, article.title)}
                      >
                        <div className="mb-2 flex items-center gap-3">
                          <h3 className="font-medium text-gray-900 leading-tight line-clamp-2 flex-1">
                            {article.title}
                          </h3>
                          {isTranslated && (
                            <span className="bg-gradient-to-r from-purple-500 to-blue-500 text-white font-medium text-xs px-1.5 py-0.5 rounded-full whitespace-nowrap" 
                                  title="مترجم بواسطة OsfoorAI">مترجم</span>
                          )}
                        </div>
                        <p className="text-gray-600 text-xs">{article.source}</p>
                      </a>
                    );

                    // Wrap translated articles with LiveArabia tooltip
                    if (isTranslated && article.osfoorAISummary) {
                      return (
                        <LiveArabiaTooltip
                          key={article.id}
                          article={{
                            title: article.title,
                            source: article.source,
                            osfoorAISummary: article.osfoorAISummary,
                            isTranslated: true,
                            translationConfidence: article.translationConfidence,
                            originalLanguage: article.originalLanguage
                          }}
                        >
                          {articleElement}
                        </LiveArabiaTooltip>
                      );
                    }

                    return articleElement;
                  })
                ) : (
                  <div className="text-sm p-2">
                    <p className="text-gray-500 text-xs">لا توجد أخبار متاحة حالياً</p>
                  </div>
                );
              })()}
            </div>
            
            {/* Learn More Button */}
            <div className="mt-4 pt-3 border-t border-gray-100">
              <Link 
                to={
                  category.id === 'politics' ? '/politics' :
                  category.id === 'news' ? '/news' :
                  category.id === 'sports' ? '/sports' :
                  category.id === 'technology' ? '/technology' :
                  category.id === 'business' ? '/business' :
                  category.id === 'entertainment' ? '/entertainment' :
                  category.id === 'religion' ? '/religion' :
                  category.id === 'science' ? '/science' :
                  category.id === 'health' ? '/health' :
                  category.id === 'culture' ? '/culture' :
                  category.id === 'youtube' ? '/youtube' :
                  category.id === 'twitter' ? '/twitter' :
                  category.id === 'sponsored' ? '/sponsored' :
                  '#'
                }
                className="text-sm text-[#EC4E20] hover:text-[#d63e16] font-medium transition-colors"
                onClick={() => trackEvent('learn_more_click', category.nameEn || category.name)}
              >
                عرض المزيد ←
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}