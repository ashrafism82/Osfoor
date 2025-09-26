import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Eye, Clock, ExternalLink, Newspaper, Globe, Trophy, Briefcase, GraduationCap, Stethoscope, Smartphone, Camera, Music, Film, Car, Plane, Building2, ShoppingBag, Utensils, Home, Users, Map, BookOpen, Heart, Laptop, Gamepad2, Scale, Gavel, Shield, Tag } from "lucide-react";
import { LiveArabiaTooltip } from "./LiveArabiaTooltip";
import { useLocation } from "wouter";

interface AdminCountryPageProps {
  countryName: string;
  countryNameAr: string;
}

interface AdminCountry {
  id: string;
  type: string;
  name: string;
  nameAr: string;
  nameEn: string;
  flag: string;
  originalId: number;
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
  countryId: number | null;
  categoryId: number | null;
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

// Enhanced icon library for countries - same as admin panel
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
  { name: 'Shield', icon: Shield, label: 'أمان' }
];

const getIconComponent = (iconName: string, rssFeeds?: RSSFeed[]) => {
  // Check if it's a favicon
  if (iconName && iconName.startsWith('favicon-')) {
    const feedId = parseInt(iconName.replace('favicon-', ''));
    const feed = Array.isArray(rssFeeds) ? rssFeeds.find((f: any) => f.id === feedId) : null;
    
    // Debug logging for our problem feeds
    if ([288, 290, 294].includes(feedId)) {
      console.log(`DEBUG: getIconComponent called for feed ID ${feedId}`, {
        iconName,
        feedFound: !!feed,
        feedName: feed?.name,
        totalRssFeeds: rssFeeds?.length
      });
    }
    
    if (feed) {
      try {
        // Enhanced domain mapping for RSS proxy services and direct feeds
        const getDomainForFavicon = (feedUrl: string, feedName: string): string => {
          const urlObj = new URL(feedUrl);
          const hostname = urlObj.hostname;
          
          // RSS.app generated feeds - extract original website from feed name
          if (hostname === 'rss.app') {
            const nameToFaviconDomain: Record<string, string> = {
              'المصري اليوم': 'almasryalyoum.com',
              'Al Masry Al Youm': 'almasryalyoum.com',
              'الجزيرة': 'aljazeera.net',
              'Al Jazeera': 'aljazeera.net',
              'سكاي نيوز عربي': 'skynewsarabia.com',
              'Sky News Arabia': 'skynewsarabia.com',
              'بي بي سي عربي': 'bbc.com',
              'BBC Arabic': 'bbc.com',
              'العربية': 'alarabiya.net',
              'Al Arabiya': 'alarabiya.net',
              'الشرق الأوسط': 'aawsat.com',
              'Asharq Al-Awsat': 'aawsat.com',
              'روسيا اليوم': 'rt.com',
              'Russia Today': 'rt.com',
              
              // Jordanian sources - comprehensive mapping
              'قناة المملكة': 'www.almamlakatv.com',
              'Al Mamlaka TV': 'www.almamlakatv.com',
              'المملكة': 'www.almamlakatv.com',
              'Mamlaka TV': 'www.almamlakatv.com',
              'خبرني': 'khaberni.com',
              'Khaberni': 'khaberni.com',
              'عمون': 'ammonnews.net',
              'صحيفة عمون': 'ammonnews.net',
              'Ammonnews': 'ammonnews.net',
              'Ammon News': 'ammonnews.net',
              'رؤيا الإخباري': 'royanews.tv',
              'Roya News': 'royanews.tv',
              'هلا أخبار': 'halaakhbar.com',
              'Hala News': 'halaakhbar.com',
              'جو 24': 'jo24.net',
              'Jo24': 'jo24.net',
              'الدستور الأردني': 'addustour.com',
              'Ad Dustour': 'addustour.com',
              'جريدة الدستور': 'addustour.com',
              
              // Additional Jordanian sources that were missing
              'الأردن اليوم': 'alurdun-alyoum.com',
              'Jordan Today': 'alurdun-alyoum.com',
              'مدار الساعة': 'medaressa.com',
              'Madar Al Sa3a': 'medaressa.com',
              'الأول نيوز': 'alawel-news.com',
              'الأول نيوز ': 'alawel-news.com',  // Handle trailing space
              'Al Awel News': 'alawel-news.com',
              'الأنباط': 'alanbatnews.net',
              'Al Anbat': 'alanbatnews.net',
              'صحيفة الرأي': 'alrai.com',
              'Al Rai': 'alrai.com',
              'جريدة الرأي': 'alrai.com'
            };
            
            // Check feed name against known mappings
            for (const [name, domain] of Object.entries(nameToFaviconDomain)) {
              if (feedName.includes(name)) {
                return domain;
              }
            }
            
            // If no specific mapping found, try to extract from feed name
            // For feeds like "Site Name RSS" or similar patterns
            const cleanName = feedName.toLowerCase().replace(/rss|feed|xml|news|أخبار/g, '').trim();
            if (cleanName.includes('masry') || cleanName.includes('مصري')) return 'almasryalyoum.com';
            if (cleanName.includes('jazeera') || cleanName.includes('جزيرة')) return 'aljazeera.net';
            if (cleanName.includes('sky') || cleanName.includes('سكاي')) return 'skynewsarabia.com';
            if (cleanName.includes('russia') || cleanName.includes('روسيا') || cleanName.includes('rt')) return 'rt.com';
            
            // Fallback for RSS.app feeds
            return 'rss.app';
          }
          
          // Direct domain mappings for feed proxies
          const directDomainMapping: Record<string, string> = {
            'feedfry.com': 'aljazeera.net',
            'feeds.skynewsarabia.com': 'skynewsarabia.com',
            'www.bbc.co.uk': 'bbc.com',
            'feeds.bbci.co.uk': 'bbc.com',
            'rss.cnn.com': 'cnn.com',
            'feeds.reuters.com': 'reuters.com'
          };
          
          return directDomainMapping[hostname] || hostname;
        };
        
        const faviconDomain = getDomainForFavicon(feed.url, feed.name);
        const faviconUrl = `https://www.google.com/s2/favicons?domain=${faviconDomain}&sz=32`;
        
        // Debug logging for our problem feeds
        if ([288, 290, 294].includes(feedId)) {
          console.log(`DEBUG: getIconComponent - Final favicon URL for feed ${feedId} (${feed.name}):`, {
            feedUrl: feed.url,
            resolvedDomain: faviconDomain,
            finalFaviconUrl: faviconUrl
          });
        }
        
        return () => (
          <img 
            src={faviconUrl} 
            alt={feed.name}
            className="h-5 w-5 object-contain"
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
  
  // Standard Lucide icons (most common case)
  const iconData = availableIcons.find(icon => icon.name === iconName);
  return iconData ? iconData.icon : Newspaper;
}

const renderIcon = (iconName: string, rssFeeds?: RSSFeed[], subcategory?: AdminSubcategory) => {
  // Check if it's a favicon
  if (iconName && iconName.startsWith('favicon-')) {
    const feedId = parseInt(iconName.replace('favicon-', ''));
    const feed = Array.isArray(rssFeeds) ? rssFeeds.find((f: RSSFeed) => f.id === feedId) : null;
    
    // Debug logging for the problem feeds (Jordan + Ammon)
    if ([288, 290, 294, 300].includes(feedId)) {
      console.log(`DEBUG: Processing favicon for feed ID ${feedId}`, {
        feedFound: !!feed,
        feedName: feed?.name,
        totalRssFeeds: rssFeeds?.length,
        subcategoryName: subcategory?.nameAr
      });
    }
    
    if (feed) {
      try {
        // Enhanced domain mapping for RSS proxy services and direct feeds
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
              'المصري اليوم': 'almasryalyoum.com',
              'Al Masry Al Youm': 'almasryalyoum.com',
              'الجزيرة': 'aljazeera.net',
              'Al Jazeera': 'aljazeera.net',
              'سكاي نيوز عربي': 'skynewsarabia.com',
              'Sky News Arabia': 'skynewsarabia.com',
              'بي بي سي عربي': 'bbc.com',
              'BBC Arabic': 'bbc.com',
              'العربية': 'alarabiya.net',
              'Al Arabiya': 'alarabiya.net',
              'الشرق الأوسط': 'aawsat.com',
              'Asharq Al-Awsat': 'aawsat.com',
              'روسيا اليوم': 'rt.com',
              'Russia Today': 'rt.com',
              
              // Jordanian sources - comprehensive mapping
              'قناة المملكة': 'www.almamlakatv.com',
              'Al Mamlaka TV': 'www.almamlakatv.com',
              'المملكة': 'www.almamlakatv.com',
              'Mamlaka TV': 'www.almamlakatv.com',
              'خبرني': 'khaberni.com',
              'Khaberni': 'khaberni.com',
              'عمون': 'ammonnews.net',
              'صحيفة عمون': 'ammonnews.net',
              'Ammonnews': 'ammonnews.net',
              'Ammon News': 'ammonnews.net',
              'رؤيا الإخباري': 'royanews.tv',
              'Roya News': 'royanews.tv',
              'هلا أخبار': 'halaakhbar.com',
              'Hala News': 'halaakhbar.com',
              'جو 24': 'jo24.net',
              'Jo24': 'jo24.net',
              'الدستور الأردني': 'addustour.com',
              'Ad Dustour': 'addustour.com',
              'جريدة الدستور': 'addustour.com',
              
              // Additional Jordanian sources that were missing
              'الأردن اليوم': 'alurdun-alyoum.com',
              'Jordan Today': 'alurdun-alyoum.com',
              'مدار الساعة': 'medaressa.com',
              'Madar Al Sa3a': 'medaressa.com',
              'الأول نيوز': 'alawel-news.com',
              'الأول نيوز ': 'alawel-news.com',  // Handle trailing space
              'Al Awel News': 'alawel-news.com',
              'الأنباط': 'alanbatnews.net',
              'Al Anbat': 'alanbatnews.net',
              'صحيفة الرأي': 'alrai.com',
              'Al Rai': 'alrai.com',
              'جريدة الرأي': 'alrai.com'
            };
            
            // Check feed name against known mappings
            for (const [name, domain] of Object.entries(nameToFaviconDomain)) {
              if (feedName.includes(name)) {
                return domain;
              }
            }
            
            // If no specific mapping found, try to extract from feed name
            // For feeds like "Site Name RSS" or similar patterns
            const cleanName = feedName.toLowerCase().replace(/rss|feed|xml|news|أخبار/g, '').trim();
            if (cleanName.includes('masry') || cleanName.includes('مصري')) return 'almasryalyoum.com';
            if (cleanName.includes('jazeera') || cleanName.includes('جزيرة')) return 'aljazeera.net';
            if (cleanName.includes('sky') || cleanName.includes('سكاي')) return 'skynewsarabia.com';
            if (cleanName.includes('russia') || cleanName.includes('روسيا') || cleanName.includes('rt')) return 'rt.com';
            if (cleanName.includes('cnn') || cleanName.includes('سي إن إن')) return 'cnn.com';
            if (cleanName.includes('france24') || cleanName.includes('فرانس')) return 'france24.com';
            if (cleanName.includes('mamlaka') || cleanName.includes('المملكة')) return 'www.almamlakatv.com';
            if (cleanName.includes('khaberni') || cleanName.includes('خبرني')) return 'khaberni.com';
            if (cleanName.includes('ammon') || cleanName.includes('عمون')) return 'ammonnews.net';
            if (cleanName.includes('الأردن اليوم') || cleanName.includes('jordan today')) return 'alurdun-alyoum.com';
            if (cleanName.includes('مدار الساعة') || cleanName.includes('medar')) return 'mdaralsaa.com';
            if (cleanName.includes('الأول نيوز') || cleanName.includes('alawel') || cleanName.includes('awel')) return 'alolalyomnews.com';
            if (cleanName.includes('الأنباط') || cleanName.includes('anbat')) return 'alanbatnews.net';
            if (cleanName.includes('الرأي') || cleanName.includes('alrai') || cleanName.includes('rai')) return 'alrai.com';
            
            // Fallback for RSS.app feeds
            return 'rss.app';
          }
          
          // Direct domain mappings for feed proxies
          const directDomainMapping: Record<string, string> = {
            'feedfry.com': 'aljazeera.net',
            'feeds.skynewsarabia.com': 'skynewsarabia.com',
            'www.bbc.co.uk': 'bbc.com',
            'feeds.bbci.co.uk': 'bbc.com',
            'rss.cnn.com': 'cnn.com',
            'feeds.reuters.com': 'reuters.com'
          };
          
          return directDomainMapping[hostname] || hostname;
        };
        
        const faviconDomain = getDomainForFavicon(feed.url, feed.name);
        const faviconUrl = `https://www.google.com/s2/favicons?domain=${faviconDomain}&sz=32`;
        
        // Debug logging for our problem feeds  
        if ([288, 290, 294, 300].includes(feedId)) {
          console.log(`DEBUG: renderIcon - Final favicon URL for feed ${feedId} (${feed.name}):`, {
            feedUrl: feed.url,
            resolvedDomain: faviconDomain,
            finalFaviconUrl: faviconUrl
          });
        }
        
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
  
  // For non-favicon icons, use the standard icon logic
  const iconData = availableIcons.find(icon => icon.name === iconName);
  const IconComponent = iconData ? iconData.icon : Newspaper;
  return <IconComponent className="h-5 w-5 text-[#EC4E20]" />;
};

export function AdminCountryPage({ countryName, countryNameAr }: AdminCountryPageProps) {
  // Fetch admin-controlled categories and subcategories 
  const { data: adminCountries = [], isLoading: adminCountriesLoading } = useQuery<AdminCountry[]>({
    queryKey: ['/api/admin/all-categories'],
    staleTime: 30000,
  });

  // Fetch RSS feeds for favicon handling (same as AdminCategoryPage)
  const { data: rssFeeds = [], isLoading: feedsLoading } = useQuery<RSSFeed[]>({
    queryKey: ['/api/rss-feeds'],
    staleTime: 300000, // Cache for 5 minutes
  });

  // Filter to get only countries from the unified API response
  const countries = adminCountries.filter(item => item.type === 'country');
  
  // Find the specific country we're displaying
  const currentCountry = countries.find(item => 
    item.name.toLowerCase() === countryNameAr.toLowerCase() ||
    item.nameEn?.toLowerCase() === countryName.toLowerCase()
  );

  // Get the country ID for ads fetching - extract numeric ID from database format
  const countryId = currentCountry?.id;
  const numericCountryId = countryId && typeof countryId === 'string' 
    ? parseInt(countryId.replace('country-', '')) 
    : countryId;



  // Fetch sponsored ads from advertisement management system
  const { data: sponsoredAds = [] } = useQuery({
    queryKey: [`/api/sponsored-ads/country/${numericCountryId}`],
    enabled: !!numericCountryId && !isNaN(Number(numericCountryId)),
  });

  if (adminCountriesLoading) {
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

  // Filter only active subcategories that belong to this country
  const activeSubcategories = currentCountry?.subcategories?.filter((sub: any) => sub.isActive) || [];

  // If no country configuration or subcategories found, show empty state
  if (!currentCountry || activeSubcategories.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
        <Globe className="w-16 h-16 text-[#EC4E20] mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          {countryNameAr}
        </h3>
        <p className="text-gray-600 dark:text-gray-400 max-w-md">
          لا توجد تصنيفات فرعية تم إنشاؤها لـ {countryNameAr} بعد
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
          يمكن إضافة تصنيفات فرعية من لوحة الإدارة
        </p>
      </div>
    );
  }

  // Use only sponsored ads from unified Ad Management system
  const combinedAds = Array.isArray(sponsoredAds) ? sponsoredAds : [];

  // Show loading state if RSS feeds are still loading and we have favicon-based icons
  const hasIconDependentSubcategories = activeSubcategories.some((sub: any) => 
    sub.icon && sub.icon.startsWith('favicon-')
  );

  if (hasIconDependentSubcategories && feedsLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
        {activeSubcategories.map((subcategory: any) => (
          <div key={subcategory.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm animate-pulse">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-gray-200 rounded-lg w-9 h-9"></div>
                <div className="h-4 bg-gray-200 rounded w-24"></div>
              </div>
              <div className="space-y-2">
                <div className="h-3 bg-gray-200 rounded"></div>
                <div className="h-3 bg-gray-200 rounded w-3/4"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
      {activeSubcategories.map((subcategory: any) => (
        <SubcategoryCard 
          key={subcategory.id} 
          subcategory={subcategory} 
          countryName={currentCountry.name}
          rssFeeds={rssFeeds}
        />
      ))}
      
      {/* Show sponsored ads if available */}
      {combinedAds.length > 0 && (
        <SponsoredContentCard 
          nativeAds={combinedAds} 
          countryName={currentCountry.name}
        />
      )}
    </div>
  );
}


function SubcategoryCard({ 
  subcategory, 
  countryName,
  rssFeeds = []
}: { 
  subcategory: AdminSubcategory; 
  countryName: string;
  rssFeeds?: RSSFeed[];
}) {
  const [, setLocation] = useLocation();
  const { data: news = [], isLoading } = useQuery({
    queryKey: ['/api/news/subcategory', subcategory.id],
    queryFn: () => fetch(`/api/news/subcategory/${subcategory.id}?limit=5`).then(res => res.json()),
    staleTime: 30000,
    enabled: !!subcategory.id && subcategory.rssFeeds.length > 0,
  });

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-md transition-all duration-200">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-[#EC4E20] bg-opacity-10 rounded-lg">
            {renderIcon(subcategory.icon || 'Newspaper', rssFeeds, subcategory)}
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
            {subcategory.nameAr}
          </h3>
        </div>
        
        <div className="space-y-3">
          {subcategory.rssFeeds.length === 0 ? (
            <div className="text-xs text-gray-500 dark:text-gray-400 p-2 border border-dashed border-gray-200 rounded">
              لا توجد أخبار متاحة حالياً
            </div>
          ) : isLoading ? (
            <div className="space-y-2">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              ))}
            </div>
          ) : news.length === 0 ? (
            <div className="text-xs text-gray-500 dark:text-gray-400 p-2">
              لا توجد أخبار متاحة حالياً
            </div>
          ) : (
            news.slice(0, 5).map((article: any) => {
              const isTranslated = article.isTranslated === true && article.originalLanguage === 'en';
              
              const articleElement = (
                <button 
                  key={article.id}
                  onClick={() => setLocation(`/مقال/${article.id}`)}
                  className="block w-full text-right text-sm hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded cursor-pointer transition-colors border-b border-gray-100 dark:border-gray-700 last:border-0"
                >
                  <div className="flex justify-between items-start gap-2 mb-1">
                    <h4 className="font-medium text-gray-900 dark:text-white leading-tight line-clamp-2 flex-1">
                      {article.title}
                      {isTranslated && (
                        <span className="inline-block mr-2 px-1.5 py-0.5 text-xs bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-md">
                          مترجم
                        </span>
                      )}
                    </h4>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                    <span>{article.source}</span>
                    <span>•</span>
                    <span>{getTimeAgo(article.publishedAt)}</span>
                    {article.views > 0 && (
                      <>
                        <span>•</span>
                        <div className="flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          <span>{article.views}</span>
                        </div>
                      </>
                    )}
                  </div>
                </button>
              );

              // Show LiveArabia tooltip for translated content
              if (isTranslated && article.osfoorAISummary) {
                return (
                  <LiveArabiaTooltip
                    key={article.id}
                    article={{
                      title: article.title,
                      source: article.source,
                      osfoorAISummary: article.osfoorAISummary,
                      isTranslated: article.isTranslated,
                      translationConfidence: article.translationConfidence,
                      originalLanguage: 'en'
                    }}
                  >
                    {articleElement}
                  </LiveArabiaTooltip>
                );
              }

              return articleElement;
            })
          )}
        </div>
        

      </div>
    </div>
  );
}

function SponsoredContentCard({ nativeAds, countryName }: { nativeAds: any[], countryName: string }) {
  // Function to handle sponsored ad click tracking (now from unified Ad Management)
  const handleSponsoredAdClick = async (ad: any) => {
    try {
      await fetch(`/api/ads/${ad.id}/click`, { method: 'POST' });
    } catch (error) {
      console.error('Failed to track sponsored ad click:', error);
    }
  };



  return (
    <div className="bg-yellow-100 dark:bg-yellow-900 border border-yellow-300 dark:border-yellow-700 rounded-lg shadow-sm hover:shadow-md transition-all duration-200">
      <div className="p-6">
        <div className="mb-4 text-left">
          <span className="bg-yellow-400 text-amber-800 text-xs px-2 py-1 rounded-full font-medium">
            محتوى مدعوم
          </span>
          <h3 className="font-semibold text-yellow-800 dark:text-yellow-200 text-lg mt-2 text-right">
            {nativeAds.length > 0 && nativeAds[0].source ? nativeAds[0].source : 'المحتوى المدعوم'}
          </h3>
        </div>
        
        <div className="space-y-3">
          {nativeAds.slice(0, 5).map((ad) => (
            <a 
              key={ad.id}
              href={ad.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-sm hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded cursor-pointer transition-colors border-b border-gray-100 dark:border-gray-700 last:border-0"
              onClick={() => handleSponsoredAdClick(ad)}
            >
              <div className="flex items-start gap-2">
                <span className="flex-1 font-medium text-amber-800 dark:text-amber-200 leading-tight">{ad.title}</span>
                <ExternalLink className="h-3 w-3 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-1" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

function getTimeAgo(dateString: string): string {
  const now = new Date();
  const publishedDate = new Date(dateString);
  const diffInMinutes = Math.floor((now.getTime() - publishedDate.getTime()) / (1000 * 60));
  
  if (diffInMinutes < 60) {
    return 'منذ دقائق';
  } else if (diffInMinutes < 24 * 60) {
    const hours = Math.floor(diffInMinutes / 60);
    return `منذ ${hours} ساعة`;
  } else if (diffInMinutes < 24 * 60 * 2) {
    return 'منذ يوم';
  } else {
    const days = Math.floor(diffInMinutes / (24 * 60));
    return `منذ ${days} أيام`;
  }
}