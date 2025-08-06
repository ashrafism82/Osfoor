import { Building2, Users, Activity, Trophy, Cpu, Heart, GraduationCap, MapPin, DollarSign } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { trackEvent } from "@/lib/analytics";
import { LiveArabiaTooltip } from "./LiveArabiaTooltip";

interface CountryCategory {
  id: string;
  name: string;
  nameAr: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}

interface CountryColumnsProps {
  countryId: string;
}

const getCountryCategories = (): CountryCategory[] => {
  return [
    {
      id: 'politics',
      name: 'Politics',
      nameAr: 'السياسة',
      icon: Building2,
      description: 'آخر الأخبار السياسية والحكومية'
    },
    {
      id: 'sports',
      name: 'Sports',
      nameAr: 'الرياضة',
      icon: Trophy,
      description: 'الأخبار الرياضية والبطولات'
    },
    {
      id: 'technology',
      name: 'Technology',
      nameAr: 'التكنولوجيا',
      icon: Cpu,
      description: 'التطورات التقنية والرقمية'
    },
    {
      id: 'business',
      name: 'Business',
      nameAr: 'الأعمال',
      icon: DollarSign,
      description: 'الأخبار الاقتصادية والتجارية'
    },
    {
      id: 'health',
      name: 'Health',
      nameAr: 'الصحة',
      icon: Heart,
      description: 'أخبار الصحة والرعاية الطبية'
    },
    {
      id: 'entertainment',
      name: 'Entertainment',
      nameAr: 'الترفيه',
      icon: Activity,
      description: 'أخبار الترفيه والثقافة'
    },
    {
      id: 'science',
      name: 'Science',
      nameAr: 'العلوم',
      icon: GraduationCap,
      description: 'الأخبار العلمية والبحوث'
    },
    {
      id: 'religion',
      name: 'Religion',
      nameAr: 'الدين',
      icon: MapPin,
      description: 'الأخبار الدينية والروحانية'
    },
    {
      id: 'culture',
      name: 'Culture',
      nameAr: 'الثقافة',
      icon: Users,
      description: 'أخبار الثقافة والتراث'
    }
  ];
};

export function CountryColumns({ countryId }: CountryColumnsProps) {
  const categories = getCountryCategories();

  // Fetch RSS feeds for favicon handling
  const { data: feeds = [] } = useQuery({
    queryKey: ['/api/rss-feeds'],
    queryFn: () => fetch('/api/rss-feeds').then(res => res.json()),
    staleTime: 300000, // Cache for 5 minutes
  });

  // Fetch news for each category using NewsBeat Protocol country-specific endpoints
  const { data: politicsNews = [], isLoading: politicsLoading } = useQuery({
    queryKey: ['/api/news/category/1/country', countryId],
    queryFn: () => fetch(`/api/news/category/1/country/${countryId}?limit=3`).then(res => res.json()),
    staleTime: 30000,
  });

  const { data: sportsNews = [], isLoading: sportsLoading } = useQuery({
    queryKey: ['/api/news/category/2/country', countryId],
    queryFn: () => fetch(`/api/news/category/2/country/${countryId}?limit=3`).then(res => res.json()),
    staleTime: 30000,
  });

  const { data: technologyNews = [], isLoading: technologyLoading } = useQuery({
    queryKey: ['/api/news/category/3/country', countryId],
    queryFn: () => fetch(`/api/news/category/3/country/${countryId}?limit=3`).then(res => res.json()),
    staleTime: 30000,
  });

  const { data: businessNews = [], isLoading: businessLoading } = useQuery({
    queryKey: ['/api/news/category/4/country', countryId],
    queryFn: () => fetch(`/api/news/category/4/country/${countryId}?limit=3`).then(res => res.json()),
    staleTime: 30000,
  });

  const { data: healthNews = [], isLoading: healthLoading } = useQuery({
    queryKey: ['/api/news/category/5/country', countryId],
    queryFn: () => fetch(`/api/news/category/5/country/${countryId}?limit=3`).then(res => res.json()),
    staleTime: 30000,
  });

  const { data: entertainmentNews = [], isLoading: entertainmentLoading } = useQuery({
    queryKey: ['/api/news/category/6/country', countryId],
    queryFn: () => fetch(`/api/news/category/6/country/${countryId}?limit=3`).then(res => res.json()),
    staleTime: 30000,
  });

  const { data: scienceNews = [], isLoading: scienceLoading } = useQuery({
    queryKey: ['/api/news/category/8/country', countryId],
    queryFn: () => fetch(`/api/news/category/8/country/${countryId}?limit=3`).then(res => res.json()),
    staleTime: 30000,
  });

  const { data: religionNews = [], isLoading: religionLoading } = useQuery({
    queryKey: ['/api/news/category/7/country', countryId],
    queryFn: () => fetch(`/api/news/category/7/country/${countryId}?limit=3`).then(res => res.json()),
    staleTime: 30000,
  });

  const { data: cultureNews = [], isLoading: cultureLoading } = useQuery({
    queryKey: ['/api/news/category/9/country', countryId],
    queryFn: () => fetch(`/api/news/category/9/country/${countryId}?limit=3`).then(res => res.json()),
    staleTime: 30000,
  });

  const isLoading = politicsLoading || sportsLoading || technologyLoading || businessLoading || 
                   healthLoading || entertainmentLoading || scienceLoading || religionLoading || cultureLoading;



  const renderSourceWithFavicon = (source: string) => {
    // Try to find RSS feed by source name to use faviconDomain from database (same logic as AdminCountryPage)
    const feed = feeds.find((f: any) => f.name === source);
    let faviconDomain = null;

    if (feed) {
      // First check if we have subcategory data with faviconDomain
      // Note: This component might not have direct subcategory access, so we'll enhance the API response
      
      // For now, use the enhanced domain extraction logic with RSS feed data
      const getDomainForFavicon = (feedUrl: string, feedName: string): string => {
        try {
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
            
            if (nameToFaviconDomain[feedName]) {
              return nameToFaviconDomain[feedName];
            }
          }
          
          // Remove www. prefix for better favicon resolution
          let resolvedHostname = hostname;
          if (hostname.startsWith('www.')) {
            resolvedHostname = hostname.substring(4);
          }
          
          return resolvedHostname;
        } catch {
          return 'rss.app';
        }
      };

      faviconDomain = getDomainForFavicon(feed.url, feed.name);
    } else {
      // Fallback to direct source name mapping if no RSS feed found
      const sourceToFaviconDomain: Record<string, string> = {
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

      faviconDomain = sourceToFaviconDomain[source];
    }
    
    if (faviconDomain) {
      const faviconUrl = `https://www.google.com/s2/favicons?domain=${faviconDomain}&sz=16`;
      
      return (
        <div className="flex items-center gap-1">
          <img 
            src={faviconUrl} 
            alt={source}
            className="h-3 w-3 object-contain"
            title={`${source} - ${faviconDomain}`}
            onError={(e) => {
              const img = e.target as HTMLImageElement;
              img.style.display = 'none';
              const parent = img.parentElement;
              if (parent && !parent.querySelector('.fallback-icon')) {
                const fallbackIcon = document.createElement('span');
                fallbackIcon.innerHTML = '📡';
                fallbackIcon.className = 'fallback-icon h-3 w-3 flex items-center justify-center text-[#EC4E20] text-xs';
                fallbackIcon.title = `${source} - Failed to load favicon from ${faviconDomain}`;
                parent.insertBefore(fallbackIcon, img);
              }
            }}
          />
          <span>{source}</span>
        </div>
      );
    }
    
    // No favicon mapping found
    return (
      <div className="flex items-center gap-1">
        <span className="h-3 w-3 flex items-center justify-center text-[#EC4E20] text-xs" title={`${source} - No favicon mapping`}>📰</span>
        <span>{source}</span>
      </div>
    );
  };

  const getCategoryNews = (categoryId: string) => {
    switch (categoryId) {
      case 'politics':
        return politicsNews;
      case 'sports':
        return sportsNews;
      case 'technology':
        return technologyNews;
      case 'business':
        return businessNews;
      case 'health':
        return healthNews;
      case 'entertainment':
        return entertainmentNews;
      case 'science':
        return scienceNews;
      case 'religion':
        return religionNews;
      case 'culture':
        return cultureNews;
      default:
        return [];
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(9)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
            <div className="h-6 bg-gray-200 rounded mb-4"></div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {categories.map((category) => {
        const Icon = category.icon;
        const categoryNews = getCategoryNews(category.id);

        return (
          <div key={category.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center mb-4">
              <Icon className="h-6 w-6 text-[#EC4E20] ml-3" />
              <h2 className="text-lg font-semibold text-gray-900">{category.nameAr}</h2>
            </div>
              
            <p className="text-gray-600 text-sm mb-4">{category.description}</p>
              
            <div className="space-y-3">
              {categoryNews.length > 0 ? (
                categoryNews.map((article: any, index: number) => (
                  <div key={index} className="text-sm hover:bg-gray-50 p-2 rounded cursor-pointer transition-colors">
                    <LiveArabiaTooltip 
                      article={{
                        title: article.title,
                        source: article.source,
                        osfoorAISummary: article.osfoorAISummary,
                        isTranslated: article.isTranslated,
                        translationConfidence: article.translationConfidence,
                        originalLanguage: article.originalLanguage
                      }}
                    >
                      <h4 className="font-medium text-gray-900 leading-tight mb-1 line-clamp-2">
                        {article.title}
                      </h4>
                    </LiveArabiaTooltip>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      {renderSourceWithFavicon(article.source)}
                      <span>{new Date(article.publishedAt).toLocaleDateString('ar-AE')}</span>
                    </div>
                    {article.excerpt && (
                      <p className="text-gray-600 text-xs mt-1 line-clamp-2">{article.excerpt}</p>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Icon className="w-12 h-12 mx-auto mb-2 opacity-30" />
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