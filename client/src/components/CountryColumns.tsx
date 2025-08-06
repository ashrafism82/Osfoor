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

  // Enhanced favicon logic
  const getDomainForFavicon = (feedUrl: string, feedName: string): string => {
    try {
      const urlObj = new URL(feedUrl);
      const hostname = urlObj.hostname;
      
      // RSS.app generated feeds - extract original website from feed name
      if (hostname === 'rss.app') {
        const nameToFaviconDomain: Record<string, string> = {
          // International sources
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
          'CNN بالعربية': 'cnn.com',
          'CNN Arabic': 'cnn.com',
          'CNN عربي أعمال': 'cnn.com',
          'سي إن إن عربي': 'cnn.com',
          'سي ان ن عربي صحة': 'cnn.com',
          'France 24': 'france24.com',
          'فرانس 24': 'france24.com',
          
          // Jordanian sources
          'قناة المملكة': 'www.almamlakatv.com',
          'Al Mamlaka TV': 'www.almamlakatv.com',
          'خبرني': 'khaberni.com',
          'عمون': 'ammonnews.net',
          'صحيفة عمون': 'ammonnews.net',
          'رؤيا الإخباري': 'royanews.tv',
          'هلا أخبار': 'halaakhbar.com',
          'جو 24': 'jo24.net',
          'الدستور الأردني': 'addustour.com',
          'جريدة الدستور': 'addustour.com',
          
          // Business & Finance
          'أرقام': 'argaam.com',
          'مباشر': 'mubasher.info',
          'صحيفة مال': 'maaal.com',
          'إرم بزنس': 'erembusiness.com',
          'CNBC عربية': 'cnbcarabia.com',
          'اقتصاد سكاي نيوز عربية': 'skynewsarabia.com',
          'انفستنج': 'investing.com',
          'أرابيان بيزنس': 'arabianbusiness.com',
          'الاقتصاد العربي': 'alarabyeconomy.com',
          
          // Technology
          'البوابة التقنية': 'tech-wd.com',
          'تقنية نيوز': 'tech-news.com',
          
          // Sports
          'كووورة': 'kooora.com',
          'Goal': 'goal.com',
          'BeIn Sports عربي': 'beinsports.com',
          
          // Egyptian sources
          'الأهرام': 'ahram.org.eg',
          'الأهرام ثقافة': 'ahram.org.eg',
          'اليوم السابع': 'youm7.com',
          'دار الهلال': 'daralhilal.com.eg',
          
          // Health & Science
          'ديلي ميديكال انفو': 'dailymedicalinfo.com',
          'ويب طب': 'webteb.com',
          'صحتك': 'sehtak.com',
          'مايو كلينك': 'mayoclinic.org',
          'الجزيرة صحة': 'aljazeera.net',
          'أنا أصدق العلم': 'ibelieveinsci.com',
          'ناسا بالعربي': 'nasainarabic.net',
          'ساينتفيك عرب': 'scientificarab.com',
          'العلوم الحقيقية': 'real-sciences.com',
          'الجزيرة علوم': 'aljazeera.net',
          'المعرفة': 'almarefa.org',
          
          // Culture & Religion
          'المورد الثقافي': 'almawred.org',
          'ثقافات': 'thaqafat.com',
          'اسلام ويب': 'islamweb.net',
          'طريق الإسلام': 'islamway.net',
          'رؤية للفكر': 'rouya.org',
          'ديوان العرب': 'diwanalarab.com'
        };
        
        // Check feed name against known mappings
        if (nameToFaviconDomain[feedName]) {
          return nameToFaviconDomain[feedName];
        }
        
        // If no exact match, check partial matches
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
        if (cleanName.includes('mamlaka') || cleanName.includes('المملكة')) return 'www.almamlakatv.com';
        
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
        'feeds.reuters.com': 'reuters.com',
        'arabic.cnn.com': 'cnn.com',
        'www.france24.com': 'france24.com',
        'france24.com': 'france24.com'
      };
      
      return directDomainMapping[hostname] || hostname;
    } catch {
      return 'rss.app';
    }
  };

  const renderSourceWithFavicon = (source: string) => {
    // Find the feed that matches this source
    const feed = feeds.find((f: any) => f.name === source);
    if (feed) {
      try {
        const faviconDomain = getDomainForFavicon(feed.url, feed.name);
        const faviconUrl = `https://www.google.com/s2/favicons?domain=${faviconDomain}&sz=16`;
        
        // Special handling for Al Mamlaka TV for debugging
        const isAlMamlaka = source === 'قناة المملكة';
        
        return (
          <div className="flex items-center gap-1">
            <img 
              src={faviconUrl} 
              alt={source}
              className="h-3 w-3 object-contain"
              title={isAlMamlaka ? `Al Mamlaka TV - Domain: ${faviconDomain}` : source}
              onError={(e) => {
                const img = e.target as HTMLImageElement;
                img.style.display = 'none';
                // Show fallback 📡 icon
                const parent = img.parentElement;
                if (parent && !parent.querySelector('.fallback-icon')) {
                  const fallbackIcon = document.createElement('span');
                  fallbackIcon.innerHTML = isAlMamlaka ? '🇯🇴' : '📡';
                  fallbackIcon.className = 'fallback-icon h-3 w-3 flex items-center justify-center text-[#EC4E20] text-xs';
                  fallbackIcon.title = isAlMamlaka ? `Al Mamlaka TV - Failed to load from: ${faviconDomain}` : 'Failed to load favicon';
                  parent.insertBefore(fallbackIcon, img);
                }
              }}
            />
            <span>{source}</span>
          </div>
        );
      } catch (error) {
        return (
          <div className="flex items-center gap-1">
            <span className="h-3 w-3 flex items-center justify-center text-[#EC4E20] text-xs" title="Error processing favicon">⚠️</span>
            <span>{source}</span>
          </div>
        );
      }
    }
    return (
      <div className="flex items-center gap-1">
        <span className="h-3 w-3 flex items-center justify-center text-[#EC4E20] text-xs" title="No RSS feed found">❓</span>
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