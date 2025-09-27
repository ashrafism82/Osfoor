import { useQuery } from "@tanstack/react-query";
import { useLocation } from 'wouter';
import { 
  AlertCircle, Trophy, Laptop, Film, Briefcase, Youtube, Twitter, Star,
  Newspaper, Globe, GraduationCap, Stethoscope, Smartphone, Camera, Music, 
  Car, Plane, Building2, ShoppingBag, Utensils, Home, Users, Map, BookOpen, 
  Heart, Gamepad2, Scale, Gavel, Shield, Flag, Zap, Lightbulb, Palette,
  ExternalLink, Tag
} from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { LiveArabiaTooltip } from "./LiveArabiaTooltip";

// Utility function for time formatting - matches homepage format
const formatTimeAgo = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
  
  if (diffInHours < 1) return 'منذ دقائق';
  if (diffInHours < 24) return `منذ ${diffInHours} ساعة`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays === 1) return 'منذ يوم';
  return `منذ ${diffInDays} أيام`;
};

interface AdminCategoryPageProps {
  categoryName: string;
  categoryNameAr: string;
}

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
  faviconDomain?: string;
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

// Available icons for subcategories - same as admin panel
const availableIcons = [
  { name: 'Newspaper', icon: Newspaper, label: 'أخبار عامة' },
  { name: 'Globe', icon: Globe, label: 'عالمي' },
  { name: 'Trophy', icon: Trophy, label: 'رياضة' },
  { name: 'Briefcase', icon: Briefcase, label: 'أعمال' },
  { name: 'GraduationCap', icon: GraduationCap, label: 'تعليم' },
  { name: 'Stethoscope', icon: Stethoscope, label: 'صحة' },
  { name: 'Smartphone', icon: Smartphone, label: 'تكنولوجيا' },
  { name: 'Camera', icon: Camera, label: 'تصوير' },
  { name: 'Music', icon: Music, label: 'موسيقى' },
  { name: 'Film', icon: Film, label: 'سينما' },
  { name: 'Car', icon: Car, label: 'سيارات' },
  { name: 'Plane', icon: Plane, label: 'طيران' },
  { name: 'Building2', icon: Building2, label: 'عقارات' },
  { name: 'ShoppingBag', icon: ShoppingBag, label: 'تسوق' },
  { name: 'Utensils', icon: Utensils, label: 'طعام' },
  { name: 'Home', icon: Home, label: 'منزل' },
  { name: 'Users', icon: Users, label: 'مجتمع' },
  { name: 'Map', icon: Map, label: 'سفر' },
  { name: 'BookOpen', icon: BookOpen, label: 'كتب' },
  { name: 'Heart', icon: Heart, label: 'صحة ولياقة' },
  { name: 'Laptop', icon: Laptop, label: 'حاسوب' },
  { name: 'Gamepad2', icon: Gamepad2, label: 'ألعاب' },
  { name: 'Scale', icon: Scale, label: 'قانون' },
  { name: 'Gavel', icon: Gavel, label: 'محكمة' },
  { name: 'Shield', icon: Shield, label: 'أمن' },
  { name: 'Flag', icon: Flag, label: 'علم' },
  { name: 'Zap', icon: Zap, label: 'طاقة' },
  { name: 'Lightbulb', icon: Lightbulb, label: 'ابتكار' },
  { name: 'Palette', icon: Palette, label: 'فن' }
];

const getIconComponent = (iconName: string, rssFeeds?: RSSFeed[]) => {
  // Standard Lucide icons (most common case)
  const iconData = availableIcons.find(icon => icon.name === iconName);
  return iconData ? iconData.icon : Newspaper;
};

const renderIcon = (iconName: string, rssFeeds?: RSSFeed[], subcategory?: AdminSubcategory) => {
  // Check if it's a favicon
  if (iconName && iconName.startsWith('favicon-')) {
    const feedId = parseInt(iconName.replace('favicon-', ''));
    const feed = Array.isArray(rssFeeds) ? rssFeeds.find((f: RSSFeed) => f.id === feedId) : null;
    
    if (feed) {
      try {
        // Enhanced domain mapping for RSS proxy services and direct feeds (same logic as AdminCountryPage)
        const getDomainForFavicon = (feedUrl: string, feedName: string): string => {
          // If subcategory has custom favicon domain, use it (same logic as admin panel)
          if (subcategory?.faviconDomain) {
            // Handle both full URL and domain formats
            try {
              const customUrl = new URL(subcategory.faviconDomain);
              let hostname = customUrl.hostname;
              // Remove www. prefix for better favicon resolution
              if (hostname.startsWith('www.')) {
                hostname = hostname.substring(4);
              }
              return hostname;
            } catch {
              // If it's not a valid URL, treat it as a domain
              return subcategory.faviconDomain;
            }
          }
          
          const urlObj = new URL(feedUrl);
          const hostname = urlObj.hostname;
          
          // RSS.app generated feeds - extract original website from feed name
          if (hostname === 'rss.app') {
            const nameToFaviconDomain: Record<string, string> = {
              // Use the exact same mappings as AdminCountryPage for consistency
              'المصري اليوم': 'almasryalyoum.com',
              'الجزيرة': 'aljazeera.net', 
              'سكاي نيوز عربي': 'skynewsarabia.com',
              'بي بي سي عربي': 'bbc.com',
              'العربية': 'alarabiya.net',
              'الشرق الأوسط': 'aawsat.com',
              'CNN بالعربية': 'cnn.com',
              'فرانس 24': 'france24.com',
              'روسيا اليوم': 'rt.com',
              'قناة المملكة': 'almamlakatv.com',
              'خبرني': 'khaberni.com',
              'عمون': 'ammonnews.net',
              'صحيفة عمون': 'ammonnews.net',
              'رؤيا الإخباري': 'royanews.tv',
              'الأردن اليوم': 'alordoon.com',
              'مدار الساعة': 'alsaa.net',
              'الأول نيوز': 'alawalnews.com'
            };
            
            // Check feed name against known mappings
            for (const [name, domain] of Object.entries(nameToFaviconDomain)) {
              if (feedName.includes(name)) {
                return domain;
              }
            }
            
            // If no specific mapping found, try to extract from feed name
            const cleanName = feedName.toLowerCase().replace(/rss|feed|xml|news|أخبار/g, '').trim();
            if (cleanName.includes('masry') || cleanName.includes('مصري')) return 'almasryalyoum.com';
            if (cleanName.includes('jazeera') || cleanName.includes('جزيرة')) return 'aljazeera.net';
            if (cleanName.includes('sky') || cleanName.includes('سكاي')) return 'skynewsarabia.com';
            if (cleanName.includes('russia') || cleanName.includes('روسيا') || cleanName.includes('rt')) return 'rt.com';
            if (cleanName.includes('cnn') || cleanName.includes('سي إن إن')) return 'cnn.com';
            if (cleanName.includes('france24') || cleanName.includes('فرانس')) return 'france24.com';
            
            // Fallback for RSS.app feeds
            return 'rss.app';
          }
          
          // Remove www. prefix for better favicon resolution
          let resolvedHostname = hostname;
          if (hostname.startsWith('www.')) {
            resolvedHostname = hostname.substring(4);
          }
          
          return resolvedHostname;
        };
        
        const faviconDomain = getDomainForFavicon(feed.url, feed.name);
        const faviconUrl = `https://www.google.com/s2/favicons?domain=${faviconDomain}&sz=32`;
        return (
          <img 
            src={faviconUrl} 
            alt={feed.name}
            className="h-5 w-5 object-contain favicon-orange-theme"
            onError={(e) => {
              const img = e.target as HTMLImageElement;
              img.style.display = 'none';
              const parent = img.parentElement;
              if (parent) {
                const fallbackIcon = document.createElement('div');
                fallbackIcon.innerHTML = '📡';
                fallbackIcon.className = 'h-5 w-5 flex items-center justify-center text-[#EC4E20]';
                parent.appendChild(fallbackIcon);
              }
            }}
          />
        );
      } catch (error) {
        console.warn('Invalid RSS feed URL for favicon:', feed.url);
        // Fall through to default icon handling
      }
    } else {
      console.warn('RSS feed not found for favicon ID:', feedId);
      // Fall through to default icon handling
    }
  }
  
  // Standard Lucide icons
  const IconComponent = getIconComponent(iconName, rssFeeds);
  return <IconComponent className="h-5 w-5 text-[#EC4E20]" />;
};

export function AdminCategoryPage({ categoryName, categoryNameAr }: AdminCategoryPageProps) {
  const [, setLocation] = useLocation();
  // Fetch admin-controlled categories and subcategories
  const { data: adminCategories = [], isLoading: adminCategoriesLoading } = useQuery<AdminCategory[]>({
    queryKey: ['/api/admin/categories-with-subcategories'],
    staleTime: 30000,
  });

  // Find current category early to get ID for sponsored ads query
  const currentCategory = adminCategories.find(cat => 
    cat.name.toLowerCase() === categoryName.toLowerCase()
  );

  // Fetch sponsored ads from unified Ad Management system - moved to top to comply with hooks rules
  const { data: sponsoredAds = [] } = useQuery({
    queryKey: [`/api/sponsored-ads/category/${currentCategory?.id || 0}`],
    enabled: !!currentCategory?.id,
    staleTime: 30000,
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

  if (!currentCategory) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
        <AlertCircle className="w-16 h-16 text-gray-400 mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          فئة {categoryNameAr} غير متوفرة
        </h3>
        <p className="text-gray-600 dark:text-gray-400 max-w-md">
          لم يتم إنشاء تصنيفات فرعية لفئة {categoryNameAr} في لوحة الإدارة بعد
        </p>
      </div>
    );
  }

  // Filter only active subcategories and sort by sortOrder
  const activeSubcategories = currentCategory.subcategories
    .filter(sub => sub.isActive)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

  // Filter sponsored ads for this category from unified Ad Management system
  const categorySponsoredAds = (sponsoredAds as any[]).filter((ad: any) => 
    ad.categoryId === currentCategory.id && ad.isActive && 
    (!ad.endDate || new Date(ad.endDate) > new Date())
  );

  // Separate native ads subcategories from regular subcategories
  const nativeAdsSubcategories = activeSubcategories.filter(sub => 
    sub.name.toLowerCase().includes('native ads') || 
    sub.name.toLowerCase().includes('إعلانات أصلية') ||
    sub.nameAr?.toLowerCase().includes('إعلانات أصلية') ||
    sub.nameEn?.toLowerCase().includes('native ads')
  );
  
  const regularSubcategories = activeSubcategories.filter(sub => 
    !sub.name.toLowerCase().includes('native ads') && 
    !sub.name.toLowerCase().includes('إعلانات أصلية') &&
    !sub.nameAr?.toLowerCase().includes('إعلانات أصلية') &&
    !sub.nameEn?.toLowerCase().includes('native ads')
  );

  if (activeSubcategories.length === 0 && categorySponsoredAds.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
        <AlertCircle className="w-16 h-16 text-gray-400 mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          لا توجد تصنيفات فرعية نشطة في {categoryNameAr}
        </h3>
        <p className="text-gray-600 dark:text-gray-400 max-w-md">
          يرجى تفعيل تصنيفات فرعية لفئة {categoryNameAr} من لوحة الإدارة
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
      {/* Regular Subcategories First */}
      {regularSubcategories.map((subcategory) => (
        <SubcategoryCard 
          key={subcategory.id} 
          subcategory={subcategory} 
          categoryName={currentCategory.name}
        />
      ))}
      
      {/* Sponsored Content Subcategory - if there are sponsored ads (always last) */}
      {categorySponsoredAds.length > 0 && (
        <SponsoredContentCard 
          nativeAds={categorySponsoredAds}
          categoryName={currentCategory.name}
        />
      )}
      
      {/* Native Ads Subcategories Always Last */}
      {nativeAdsSubcategories.map((subcategory) => (
        <SubcategoryCard 
          key={subcategory.id} 
          subcategory={subcategory} 
          categoryName={currentCategory.name}
        />
      ))}
    </div>
  );
}

function SubcategoryCard({ 
  subcategory, 
  categoryName
}: { 
  subcategory: AdminSubcategory; 
  categoryName: string;
}) {
  const [, setLocation] = useLocation();
  const { data: news = [], isLoading } = useQuery({
    queryKey: ['/api/news/subcategory', subcategory.id],
    queryFn: async () => {
      try {
        const res = await fetch(`/api/news/subcategory/${subcategory.id}?limit=5`);
        if (!res.ok) {
          console.error(`Failed to fetch news for subcategory ${subcategory.id}: HTTP ${res.status}`);
          return [];
        }
        return await res.json();
      } catch (error) {
        console.error(`Failed to fetch news for subcategory ${subcategory.id}:`, error);
        return [];
      }
    },
    staleTime: 30000,
    enabled: !!subcategory.id && subcategory.rssFeeds.length > 0,
    retry: 1,
    retryDelay: 1000
  });

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-md transition-all duration-200">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-[#EC4E20] bg-opacity-10 rounded-lg">
            {renderIcon(subcategory.icon || 'Newspaper', subcategory.rssFeeds, subcategory)}
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
            {subcategory.nameAr}
          </h3>
        </div>
        
        <div className="space-y-3">
          {subcategory.rssFeeds.length === 0 ? (
            <div className="text-xs text-gray-500 p-2 border border-dashed border-gray-200 rounded">
              لا توجد أخبار متاحة حالياً
            </div>
          ) : isLoading ? (
            <div className="space-y-2">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="h-4 bg-gray-200 rounded animate-pulse"></div>
              ))}
            </div>
          ) : news.length === 0 ? (
            <div className="text-xs text-gray-500 p-2">
              لا توجد أخبار متاحة حالياً
            </div>
          ) : (
            news.slice(0, 5).map((article: any) => {
              const isTranslated = article.isTranslated === true && article.originalLanguage === 'en';
              
              const articleElement = (
                <button
                  key={article.id}
                  onClick={() => {
                    trackEvent('article_click', categoryName, article.title);
                    setLocation(`/مقال/${article.id}`);
                  }}
                  className="block w-full text-right text-sm hover:bg-gray-50 p-2 rounded cursor-pointer transition-colors"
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
                  <div className="text-xs text-gray-600">
                    {article.source} • {formatTimeAgo(article.publishedAt)}
                  </div>
                </button>
              );

              return isTranslated ? (
                <LiveArabiaTooltip key={article.id} article={article}>
                  {articleElement}
                </LiveArabiaTooltip>
              ) : articleElement;
            })
          )}
        </div>


      </div>
    </div>
  );
}

function SponsoredContentCard({ nativeAds, categoryName }: { nativeAds: any[], categoryName: string }) {
  // Function to handle sponsored ad click tracking (now from unified Ad Management)
  const handleSponsoredAdClick = async (ad: any) => {
    try {
      await fetch(`/api/ads/${ad.id}/click`, { method: 'POST' });
      trackEvent('sponsored_ad_click', categoryName, ad.title);
    } catch (error) {
      console.error('Failed to track sponsored ad click:', error);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-md transition-all duration-200">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-[#EC4E20] bg-opacity-10 rounded-lg">
            <Tag className="h-5 w-5 text-[#EC4E20]" />
          </div>
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
              {nativeAds.length > 0 && nativeAds[0].source ? nativeAds[0].source : 'المحتوى المدعوم'}
            </h3>
            <span className="bg-yellow-400 text-yellow-900 text-xs px-2 py-1 rounded-full font-medium">
              محتوى مدعوم
            </span>
          </div>
        </div>
        
        <div className="space-y-3">
          {nativeAds.slice(0, 5).map((ad) => (
            <a 
              key={ad.id}
              href={ad.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-sm hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded cursor-pointer transition-colors"
              onClick={() => handleSponsoredAdClick(ad)}
            >
              <div className="font-medium text-gray-900 dark:text-white leading-tight mb-1">
                <div className="flex items-start gap-2">
                  <span className="flex-1">{ad.title}</span>
                  <ExternalLink className="h-3 w-3 text-gray-400 flex-shrink-0 mt-1" />
                </div>
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">
                إعلان • منذ {formatTimeAgo(ad.createdAt)}
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}