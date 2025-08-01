import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { AlertCircle, Trophy, Laptop, Film, Briefcase, Youtube, Twitter, Star, Heart } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { LiveArabiaTooltip } from "./LiveArabiaTooltip";

// Utility function for time formatting
const formatTimeAgo = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
  
  if (diffInHours < 1) return 'منذ دقائق';
  if (diffInHours < 24) return `منذ ${diffInHours} ساعة`;
  const diffInDays = Math.floor(diffInHours / 24);
  return `منذ ${diffInDays} يوم`;
};

// Icon mapping for categories
const iconMap: Record<string, any> = {
  'politics': AlertCircle,
  'sports': Trophy,
  'technology': Laptop,
  'entertainment': Film,
  'business': Briefcase,
  'religion': Star,
  'science': Laptop,
  'health': Heart,
  'culture': Film,
  'youtube': Youtube,
  'twitter': Twitter,
  'default': AlertCircle
};

interface AdminCategory {
  id: number;
  name: string;
  nameAr: string;
  description: string;
  icon: string;
  isActive: boolean;
  sortOrder: number;
  subcategories: AdminSubcategory[];
}

interface AdminSubcategory {
  id: number;
  name: string;
  nameAr: string;
  nameEn: string;
  description: string;
  categoryId: number;
  isActive: boolean;
  sortOrder: number;
  rssFeeds: RSSFeed[];
}

interface RSSFeed {
  id: number;
  name: string;
  url: string;
  subcategoryId: number;
  isActive: boolean;
}

export function AdminControlledNews() {
  // Fetch admin-controlled categories and subcategories - SINGLE SOURCE OF TRUTH
  const { data: adminCategories = [], isLoading: adminCategoriesLoading } = useQuery<AdminCategory[]>({
    queryKey: ['/api/admin/categories-with-subcategories'],
    staleTime: 30000,
  });

  // YouTube and Twitter content
  const { data: youtubeTrending = [] } = useQuery({
    queryKey: ['/api/youtube/trending-videos'],
    queryFn: async () => {
      try {
        const response = await fetch('/api/youtube/trending-videos?limit=3');
        return response.ok ? await response.json() : [];
      } catch (error) {
        return [];
      }
    },
    staleTime: 60000,
    retry: false,
  });

  const { data: twitterTrending = [] } = useQuery({
    queryKey: ['/api/twitter/tweets'],
    queryFn: async () => {
      try {
        const response = await fetch('/api/twitter/tweets?limit=3');
        return response.ok ? await response.json() : [];
      } catch (error) {
        return [];
      }
    },
    staleTime: 60000,
    retry: false,
  });

  // Sort categories by sortOrder for consistent display
  const sortedCategories = [...adminCategories].sort((a, b) => a.sortOrder - b.sortOrder);
  
  // Create category-specific news queries using rollup endpoint for exactly 5 headlines
  const categoryNewsQueries = sortedCategories.map(category => {
    return useQuery({
      queryKey: ['/api/news/category', category.id, 'rollup'],
      queryFn: async () => {
        console.log(`Fetching news for category ${category.name} (ID: ${category.id})`);
        const response = await fetch(`/api/news/category/${category.id}/rollup?limit=5`);
        const data = await response.json();
        console.log(`Category ${category.name} returned ${data.length} articles`);
        return data;
      },
      staleTime: 30000,
      enabled: !!category.id,
    });
  });

  if (adminCategoriesLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 animate-pulse">
            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
            <div className="space-y-3">
              {[...Array(3)].map((_, j) => (
                <div key={j} className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (adminCategories.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
        <AlertCircle className="w-16 h-16 text-gray-400 mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          لا توجد تصنيفات محددة
        </h3>
        <p className="text-gray-600 dark:text-gray-400 max-w-md">
          يرجى إضافة تصنيفات وتصنيفات فرعية وخلاصات RSS من لوحة الإدارة لعرض الأخبار
        </p>
        <Link 
          to="/admin/news" 
          className="mt-4 px-6 py-2 bg-[#EC4E20] text-white rounded-lg hover:bg-[#d63e16] transition-colors"
        >
          انتقل إلى لوحة الإدارة
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
      {sortedCategories.map((category) => {
        const categoryKey = category.name.toLowerCase();
        const IconComponent = iconMap[categoryKey] || iconMap.default;
        
        // Debug logging for icon mapping
        console.log(`🔍 Category ${category.name} icon debug:`, {
          categoryName: category.name,
          categoryKey,
          iconComponent: IconComponent.name,
          iconMap: iconMap[categoryKey] ? 'found' : 'using default',
          availableIcons: Object.keys(iconMap)
        });
        
        return (
          <div key={category.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-md transition-all duration-200">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-[#EC4E20] bg-opacity-10 rounded-lg">
                  <IconComponent className="w-5 h-5 text-[#EC4E20]" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
                  {category.nameAr}
                </h3>
              </div>
              
              <div className="space-y-3">
                {(() => {
                  // Get category news data from the queries
                  const categoryIndex = sortedCategories.findIndex(cat => cat.id === category.id);
                  const categoryNews = categoryIndex !== -1 ? categoryNewsQueries[categoryIndex]?.data : [];
                  
                  // Debug logging for health category
                  if (category.name === 'Health') {
                    console.log(`🔍 Health category debug:`, {
                      categoryId: category.id,
                      categoryIndex,
                      categoryNewsLength: categoryNews?.length || 0,
                      categoryNews: categoryNews?.slice(0, 2), // First 2 articles for debugging
                      isLoading: categoryNewsQueries[categoryIndex]?.isLoading,
                      error: categoryNewsQueries[categoryIndex]?.error,
                      data: categoryNewsQueries[categoryIndex]?.data
                    });
                  }
                  
                  if (categoryNews && categoryNews.length > 0) {
                    return categoryNews.slice(0, 5).map((article: any, index: number) => {
                      const isTranslated = article.isTranslated === true && article.originalLanguage === 'en';
                      
                      const articleElement = (
                        <a 
                          key={article.id}
                          href={article.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-sm hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded cursor-pointer transition-colors"
                          onClick={() => trackEvent('article_click', category.name, article.title)}
                        >
                          <div className="font-medium text-gray-900 dark:text-white leading-tight mb-1">
                            <div className="flex items-start gap-2">
                              <span className="flex-1">{article.title}</span>
                              {isTranslated && (
                                <span 
                                  className="bg-gradient-to-r from-purple-500 to-blue-500 text-white text-xs px-2 py-1 rounded-full whitespace-nowrap flex-shrink-0" 
                                  title="مترجم بواسطة OsfoorAI"
                                >
                                  مترجم
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="text-xs text-gray-500">
                            {article.source} • {formatTimeAgo(article.publishedAt)}
                          </div>
                        </a>
                      );

                      return isTranslated ? (
                        <LiveArabiaTooltip key={article.id} article={article}>
                          {articleElement}
                        </LiveArabiaTooltip>
                      ) : articleElement;
                    });
                  } else {
                    // Fallback: Filter only active subcategories
                    const activeSubcategories = category.subcategories.filter(sub => sub.isActive);
                    
                    return activeSubcategories.length > 0 ? (
                      activeSubcategories.slice(0, 3).map((subcategory) => (
                        <AdminSubcategoryNews 
                          key={subcategory.id} 
                          subcategory={subcategory} 
                          categoryName={category.name}
                        />
                      ))
                    ) : (
                      <div className="text-sm text-gray-500 p-2 border border-dashed border-gray-200 rounded">
                        لا توجد أخبار متاحة
                      </div>
                    );
                  }
                })()}
              </div>

              {/* Special handling for YouTube and Twitter */}
              {category.name.toLowerCase() === 'youtube' && (
                <div className="space-y-3 mt-4">
                  {youtubeTrending.slice(0, 3).map((video: any) => (
                    <a 
                      key={video.videoId}
                      href={video.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-sm hover:bg-gray-50 p-2 rounded cursor-pointer transition-colors"
                      onClick={() => trackEvent('youtube_video_click', 'homepage', video.title)}
                    >
                      <div className="font-medium text-gray-900 dark:text-white leading-tight mb-1">
                        {video.title}
                      </div>
                      <div className="text-xs text-gray-500">
                        {video.channelTitle} • {video.viewCount} مشاهدة
                      </div>
                    </a>
                  ))}
                </div>
              )}

              {category.name.toLowerCase() === 'twitter' && (
                <div className="space-y-3 mt-4">
                  {twitterTrending.slice(0, 3).map((tweet: any) => (
                    <a 
                      key={tweet.id}
                      href={tweet.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-sm hover:bg-gray-50 p-2 rounded cursor-pointer transition-colors"
                      onClick={() => trackEvent('twitter_tweet_click', 'homepage', tweet.text)}
                    >
                      <div className="font-medium text-gray-900 dark:text-white leading-tight mb-1">
                        {tweet.text}
                      </div>
                      <div className="text-xs text-gray-500">
                        @{tweet.username} • {tweet.createdAt}
                      </div>
                    </a>
                  ))}
                </div>
              )}
              
              <div className="mt-4 pt-3 border-t border-gray-100">
                <Link 
                  to={
                    category.name === 'Politics' ? '/politics' :
                    category.name === 'Sports' ? '/sports' :
                    category.name === 'Technology' ? '/technology' :
                    category.name === 'Business' ? '/business' :
                    category.name === 'Entertainment' ? '/entertainment' :
                    category.name === 'Religion' ? '/religion' :
                    category.name === 'Science' ? '/science' :
                    category.name === 'Health' ? '/health' :
                    category.name === 'Culture' ? '/culture' :
                    category.name === 'YouTube' ? '/youtube' :
                    category.name === 'Twitter' ? '/twitter' :
                    '#'
                  }
                  className="text-sm text-[#EC4E20] hover:text-[#d63e16] font-medium transition-colors"
                  onClick={() => trackEvent('learn_more_click', category.name)}
                >
                  عرض المزيد ←
                </Link>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function AdminSubcategoryNews({ subcategory, categoryName }: { subcategory: AdminSubcategory, categoryName: string }) {
  const { data: news = [], isLoading } = useQuery({
    queryKey: ['/api/news/subcategory', subcategory.id],
    queryFn: () => fetch(`/api/news/subcategory/${subcategory.id}?limit=5`).then(res => res.json()),
    staleTime: 30000,
    enabled: !!subcategory.id && subcategory.isActive,
  });

  // Don't show loading state for subcategories 
  if (!subcategory.rssFeeds || subcategory.rssFeeds.length === 0) {
    return (
      <div className="text-xs text-gray-500 p-2 border border-dashed border-gray-200 rounded">
        {subcategory.nameAr}: لا توجد خلاصات RSS محددة
      </div>
    );
  }

  if (news.length === 0 && !isLoading) {
    return (
      <div className="text-xs text-gray-500 p-2">
        {subcategory.nameAr}: لا توجد أخبار متاحة
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="text-xs text-gray-500 p-2">
        {subcategory.nameAr}: جاري التحميل...
      </div>
    );
  }

  return (
    <div className="mb-4">
      <div className="text-xs font-medium text-gray-700 mb-2 px-2">
        <span>{subcategory.nameAr}</span>
      </div>
      <div className="space-y-2">
        {news.slice(0, 5).map((article: any, index: number) => {
          const isTranslated = article.isTranslated === true && article.originalLanguage === 'en';
          
          const articleElement = (
            <a 
              key={article.id}
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-sm hover:bg-gray-50 p-2 rounded cursor-pointer transition-colors"
              onClick={() => trackEvent('article_click', categoryName, article.title)}
            >
              <div className="font-medium text-gray-900 dark:text-white leading-tight mb-1">
                <div className="flex items-start gap-2">
                  <span className="flex-1">{article.title}</span>
                  {isTranslated && (
                    <span 
                      className="bg-gradient-to-r from-purple-500 to-blue-500 text-white text-xs px-2 py-1 rounded-full whitespace-nowrap flex-shrink-0" 
                      title="مترجم بواسطة OsfoorAI"
                    >
                      مترجم
                    </span>
                  )}
                </div>
              </div>
              <div className="text-xs text-gray-500">
                {article.source} • {formatTimeAgo(article.publishedAt)}
              </div>
            </a>
          );

          return isTranslated ? (
            <LiveArabiaTooltip key={article.id} article={article}>
              {articleElement}
            </LiveArabiaTooltip>
          ) : articleElement;
        })}
      </div>
    </div>
  );
}