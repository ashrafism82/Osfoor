import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { AlertCircle, Trophy, Laptop, Film, Briefcase, Youtube, Twitter, Star, Play, Eye, Scale, Building2, Heart, Globe } from "lucide-react";
import { SiYoutube, SiX } from "react-icons/si";
import { trackEvent } from "@/lib/analytics";
import { LiveArabiaTooltip } from "./LiveArabiaTooltip";
// Import all navigation icons
import * as LucideIcons from "lucide-react";

// Helper function to format Arabic time
function formatArabicTime(dateString: string): string {
  const publishedDate = new Date(dateString);
  const now = new Date();
  const diffInMinutes = Math.floor((now.getTime() - publishedDate.getTime()) / (1000 * 60));
  
  if (diffInMinutes < 60) {
    return 'منذ دقائق';
  } else if (diffInMinutes < 1440) { // Less than 24 hours
    const hours = Math.floor(diffInMinutes / 60);
    if (hours === 1) return 'منذ ساعة';
    if (hours === 2) return 'منذ ساعتين';
    return `منذ ${hours} ساعات`;
  } else {
    const days = Math.floor(diffInMinutes / 1440);
    if (days === 1) return 'منذ يوم';
    if (days === 2) return 'منذ يومين';
    return `منذ ${days} أيام`;
  }
}

// Function to get navigation icon component from icon name
const getNavigationIconComponent = (iconName?: string) => {
  if (!iconName) return Globe;
  
  // Handle special cases first
  if (iconName === 'youtube') return Youtube;
  if (iconName === 'twitter') return Twitter;
  
  // Get icon from Lucide Icons using the name
  const IconComponent = (LucideIcons as any)[iconName] || Globe;
  return IconComponent;
};

// Legacy icon mapping for fallback (if navigation icon is not available)
const iconMap: Record<string, any> = {
  'politics': Scale,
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
  icon: string;
  isActive: boolean;
  sortOrder: number;
  categoryId: number;
  rssFeeds: RSSFeed[];
}

interface RSSFeed {
  id: number;
  name: string;
  url: string;
  subcategoryId: number;
  isActive: boolean;
}

export function AdminControlledNewsFixed() {
  // Fetch admin-controlled categories and subcategories - SINGLE SOURCE OF TRUTH
  const { data: adminCategories = [], isLoading: adminCategoriesLoading } = useQuery<AdminCategory[]>({
    queryKey: ['/api/admin/categories-with-subcategories'],
    staleTime: 300000, // 5 minutes - categories don't change often
    gcTime: 600000, // 10 minutes cache (renamed from cacheTime in v5)
  });

  // Fetch navigation items that should show on homepage
  const { data: homepageNavItems = [], isLoading: navLoading } = useQuery({
    queryKey: ['/api/navigation/homepage'],
    staleTime: 300000, // 5 minutes - navigation doesn't change often
    gcTime: 600000, // 10 minutes cache
  });

  // YouTube and Twitter content - optimized for faster loading
  const { data: youtubeTrending = [] } = useQuery({
    queryKey: ['/api/youtube/trending-videos', 'homepage', 3],
    queryFn: async () => {
      try {
        const response = await fetch('/api/youtube/trending-videos?limit=3'); // Reduced limit for faster loading
        return response.ok ? await response.json() : [];
      } catch (error) {
        return [];
      }
    },
    staleTime: 300000, // 5 minutes - YouTube trending doesn't change frequently
    gcTime: 600000, // 10 minutes cache
    retry: false,
  });

  const { data: twitterTrending = [] } = useQuery({
    queryKey: ['/api/twitter/tweets'],
    queryFn: async () => {
      try {
        const response = await fetch('/api/twitter/tweets?limit=3'); // Reduced limit for faster loading
        return response.ok ? await response.json() : [];
      } catch (error) {
        return [];
      }
    },
    staleTime: 300000, // 5 minutes - Twitter trending doesn't change frequently
    gcTime: 600000, // 10 minutes cache
    retry: false,
  });

  // Fixed category queries to avoid hooks order issues
  // Optimized category queries with priority loading and better caching
  const politicsQuery = useQuery({
    queryKey: ['/api/news/category/1/rollup'],
    queryFn: () => fetch('/api/news/category/1/rollup?limit=3').then(res => res.json()), // Further reduced for speed
    staleTime: 180000, // 3 minutes
    gcTime: 600000, // 10 minutes cache
    enabled: !adminCategoriesLoading,
  });

  const sportsQuery = useQuery({
    queryKey: ['/api/news/category/2/rollup'],
    queryFn: () => fetch('/api/news/category/2/rollup?limit=3').then(res => res.json()),
    staleTime: 180000,
    gcTime: 600000,
    enabled: !adminCategoriesLoading,
  });

  const technologyQuery = useQuery({
    queryKey: ['/api/news/category/3/rollup'],
    queryFn: () => fetch('/api/news/category/3/rollup?limit=3').then(res => res.json()),
    staleTime: 180000, // 3 minutes
    gcTime: 600000, // 10 minutes cache
    enabled: !adminCategoriesLoading,
  });

  const businessQuery = useQuery({
    queryKey: ['/api/news/category/4/rollup'],
    queryFn: () => fetch('/api/news/category/4/rollup?limit=3').then(res => res.json()),
    staleTime: 180000,
    gcTime: 600000,
    enabled: !adminCategoriesLoading,
  });

  const healthQuery = useQuery({
    queryKey: ['/api/news/category/5/rollup'],
    queryFn: () => fetch('/api/news/category/5/rollup?limit=3').then(res => res.json()),
    staleTime: 180000,
    gcTime: 600000,
    enabled: !adminCategoriesLoading,
  });

  const entertainmentQuery = useQuery({
    queryKey: ['/api/news/category/6/rollup'],
    queryFn: () => fetch('/api/news/category/6/rollup?limit=3').then(res => res.json()),
    staleTime: 180000,
    gcTime: 600000,
    enabled: !adminCategoriesLoading,
  });

  const religionQuery = useQuery({
    queryKey: ['/api/news/category/7/rollup'],
    queryFn: () => fetch('/api/news/category/7/rollup?limit=3').then(res => res.json()),
    staleTime: 180000,
    gcTime: 600000,
    enabled: !adminCategoriesLoading,
  });

  const scienceQuery = useQuery({
    queryKey: ['/api/news/category/8/rollup'],
    queryFn: () => fetch('/api/news/category/8/rollup?limit=3').then(res => res.json()),
    staleTime: 180000,
    gcTime: 600000,
    enabled: !adminCategoriesLoading,
  });

  const cultureQuery = useQuery({
    queryKey: ['/api/news/category/9/rollup'],
    queryFn: () => fetch('/api/news/category/9/rollup?limit=3').then(res => res.json()),
    staleTime: 180000,
    gcTime: 600000,
    enabled: !adminCategoriesLoading,
  });

  // Map category IDs to their respective queries
  const getCategoryQuery = (categoryId: number) => {
    switch (categoryId) {
      case 1: return politicsQuery;
      case 2: return sportsQuery;
      case 3: return technologyQuery;
      case 4: return businessQuery;
      case 5: return healthQuery;
      case 6: return entertainmentQuery;
      case 7: return religionQuery;
      case 8: return scienceQuery;
      case 9: return cultureQuery;
      default: return { data: [] };
    }
  };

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

  if (!adminCategories || adminCategories.length === 0) {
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

  // Filter categories based on homepage navigation settings and merge with navigation icon data
  const filteredCategoriesWithNav = adminCategories
    .map((category: AdminCategory) => {
      // Find the navigation item for this category
      const navItems = Array.isArray(homepageNavItems) ? homepageNavItems : [];
      const navItem = navItems.find((nav: any) => 
        nav.categoryId === category.id && nav.showOnHomepage === true
      );
      
      if (!navItem) return null;
      
      // Merge category data with navigation icon data
      return {
        ...category,
        navigationIcon: navItem.icon,
        navigationId: navItem.id
      };
    })
    .filter(Boolean); // Remove null entries

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
      {filteredCategoriesWithNav.map((category: any) => {
        // Use navigation icon if available, fallback to legacy mapping
        const IconComponent = category.navigationIcon 
          ? getNavigationIconComponent(category.navigationIcon)
          : (iconMap[category.name.toLowerCase()] || iconMap.default);
        
        // Get category-specific news from rollup queries
        const categoryQuery = getCategoryQuery(category.id);
        const categoryNewsData = categoryQuery.data || [];
        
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
                  // Special handling for YouTube
                  if (category.name.toLowerCase() === 'youtube') {
                    return youtubeTrending.length > 0 ? (
                      youtubeTrending.slice(0, 5).map((video: any) => (
                        <a 
                          key={video.videoId}
                          href={video.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-sm hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded cursor-pointer transition-colors"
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
                              <h3 className="font-medium text-gray-900 dark:text-white leading-tight line-clamp-2 mb-1">
                                {video.titleAr || video.title}
                              </h3>
                              <p className="text-gray-600 dark:text-gray-300 text-xs mb-1">{video.channelName}</p>
                              <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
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
                        <p className="text-gray-500 dark:text-gray-400 text-xs">لا توجد فيديوهات متاحة حالياً</p>
                      </div>
                    );
                  }

                  // Special handling for Twitter
                  if (category.name.toLowerCase() === 'twitter') {
                    return twitterTrending.length > 0 ? (
                      twitterTrending.slice(0, 5).map((tweet: any) => (
                        <a 
                          key={tweet.id}
                          href={tweet.tweetUrl || `https://twitter.com/${tweet.handle}/status/${tweet.tweetId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-sm hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded cursor-pointer transition-colors"
                          onClick={() => trackEvent('twitter_tweet_click', 'homepage', tweet.content)}
                        >
                          <div className="flex gap-3 mb-2">
                            <div className="flex-shrink-0">
                              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                                {tweet.username.charAt(0)}
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-medium text-gray-900 dark:text-white leading-tight line-clamp-2 mb-1">
                                {tweet.content}
                              </h3>
                              <p className="text-gray-600 dark:text-gray-300 text-xs mb-1">
                                @{tweet.username}
                              </p>
                              <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                                <span>❤️ {tweet.likeCount || 0}</span>
                                <span>🔄 {tweet.retweetCount || 0}</span>
                              </div>
                            </div>
                          </div>
                        </a>
                      ))
                    ) : (
                      <div className="text-sm p-2">
                        <p className="text-gray-500 dark:text-gray-400 text-xs">لا توجد تغريدات متاحة حالياً</p>
                      </div>
                    );
                  }

                  // Display real news articles for other categories using rollup data
                  return categoryNewsData.length > 0 ? (
                    categoryNewsData.slice(0, 5).map((article: any) => {
                      // Check if this is a translated English article (LiveArabia Protocol)
                      const isTranslated = article.isTranslated === true && article.originalLanguage === 'en';
                      
                      const articleElement = (
                        <a 
                          key={article.id}
                          href={article.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-sm hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded cursor-pointer transition-colors"
                          onClick={() => trackEvent('article_click', category.name, article.title)}
                        >
                          <div className="mb-2 flex items-center gap-3">
                            <h3 className="font-medium text-gray-900 dark:text-white leading-tight line-clamp-2 flex-1">
                              {article.title}
                            </h3>
                            {isTranslated && (
                              <span className="bg-gradient-to-r from-purple-500 to-blue-500 text-white font-medium text-xs px-1.5 py-0.5 rounded-full whitespace-nowrap" 
                                    title="مترجم بواسطة OsfoorAI">مترجم</span>
                            )}
                          </div>
                          <p className="text-gray-600 dark:text-gray-300 text-xs">
                            {article.source} • {formatArabicTime(article.publishedAt || article.createdAt)}
                          </p>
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
                      <p className="text-gray-500 dark:text-gray-400 text-xs">لا توجد أخبار متاحة حالياً</p>
                    </div>
                  );
                })()}
              </div>

              {/* Learn More Button */}
              <div className="mt-4 pt-3 border-t border-gray-100">
                <Link 
                  to={
                    category.name.toLowerCase() === 'politics' ? '/politics' :
                    category.name.toLowerCase() === 'sports' ? '/sports' :
                    category.name.toLowerCase() === 'technology' ? '/technology' :
                    category.name.toLowerCase() === 'business' ? '/business' :
                    category.name.toLowerCase() === 'entertainment' ? '/entertainment' :
                    category.name.toLowerCase() === 'religion' ? '/religion' :
                    category.name.toLowerCase() === 'science' ? '/science' :
                    category.name.toLowerCase() === 'health' ? '/health' :
                    category.name.toLowerCase() === 'culture' ? '/culture' :
                    category.name.toLowerCase() === 'youtube' ? '/youtube' :
                    category.name.toLowerCase() === 'twitter' ? '/twitter' :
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
      {/* YouTube Card */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-md transition-all duration-200">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-[#EC4E20] bg-opacity-10 rounded-lg">
              <SiYoutube className="w-5 h-5 text-[#EC4E20]" />
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white text-lg">يوتيوب</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            {youtubeTrending.slice(0, 4).map((video: any) => (
              <a 
                key={video.videoId}
                href={video.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block cursor-pointer transition-opacity hover:opacity-80"
                onClick={() => trackEvent('youtube_thumbnail_click', 'homepage', video.title)}
              >
                <div className="relative">
                  <img 
                    src={video.thumbnail} 
                    alt={video.titleAr || video.title}
                    className="w-full h-20 object-cover rounded"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Play className="w-4 h-4 text-white drop-shadow-lg" fill="white" />
                  </div>

                </div>
                <p className="text-xs font-medium text-gray-900 dark:text-white leading-tight line-clamp-2 mt-1">
                  {video.titleAr || video.title}
                </p>
              </a>
            ))}
            
            {youtubeTrending.length === 0 && (
              <div className="col-span-2 text-center py-8">
                <p className="text-gray-500 text-xs">لا توجد فيديوهات متاحة حالياً</p>
              </div>
            )}
          </div>

          {/* Learn More Button */}
          <div className="mt-4 pt-3 border-t border-gray-100">
            <Link 
              to="/youtube"
              className="text-sm text-[#EC4E20] hover:text-[#d63e16] font-medium transition-colors"
              onClick={() => trackEvent('learn_more_click', 'youtube')}
            >
              عرض المزيد ←
            </Link>
          </div>
        </div>
      </div>
      {/* X (Twitter) Card */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-md transition-all duration-200">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-[#EC4E20] bg-opacity-10 rounded-lg">
              <SiX className="w-5 h-5 text-[#EC4E20]" />
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white text-lg">اكس</h3>
          </div>
          
          <div className="space-y-3">
            {twitterTrending.slice(0, 4).map((tweet: any) => (
              <a 
                key={tweet.tweetId}
                href={tweet.tweetUrl || `https://twitter.com/${tweet.handle}/status/${tweet.tweetId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-sm hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded cursor-pointer transition-colors"
                onClick={() => trackEvent('twitter_card_click', 'homepage', tweet.content)}
              >
                <div className="flex gap-2">
                  <div className="flex-shrink-0">
                    <div className="w-6 h-6 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                      <img 
                        src={tweet.avatar || `https://unavatar.io/twitter/${tweet.username}`}
                        alt={`${tweet.username} avatar`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          const nextElement = target.nextElementSibling as HTMLElement;
                          if (nextElement) {
                            nextElement.style.display = 'flex';
                          }
                        }}
                      />
                      <div className="w-full h-full bg-gray-500 rounded-full flex items-center justify-center text-white text-xs font-bold hidden">
                        {tweet.username.charAt(0)}
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-900 dark:text-white leading-tight line-clamp-2 text-xs">
                      {tweet.contentAr || tweet.content}
                    </p>
                    <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">
                      @{tweet.username}
                    </p>
                  </div>
                </div>
              </a>
            ))}
            
            {twitterTrending.length === 0 && (
              <div className="text-center py-4">
                <p className="text-gray-500 text-xs">لا توجد تغريدات متاحة حالياً</p>
              </div>
            )}
          </div>

          {/* Learn More Button */}
          <div className="mt-4 pt-3 border-t border-gray-100">
            <Link 
              to="/twitter"
              className="text-sm text-[#EC4E20] hover:text-[#d63e16] font-medium transition-colors"
              onClick={() => trackEvent('learn_more_click', 'twitter')}
            >
              عرض المزيد ←
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}