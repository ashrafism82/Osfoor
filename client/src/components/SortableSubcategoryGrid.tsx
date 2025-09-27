import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { Globe, Eye, GripVertical } from 'lucide-react';
import { LiveArabiaTooltip } from './LiveArabiaTooltip';

interface SortableItem {
  id: string;
  type: 'subcategory' | 'ad';
  data: any;
  sortOrder: number;
}

interface SortableSubcategoryGridProps {
  countryName: string;
  countryNameAr: string;
  countryId?: number;
}

function SortableItem({ item, countryName }: { item: SortableItem; countryName: string }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  if (item.type === 'ad') {
    return (
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        className="relative group"
      >
        <div className="absolute top-2 left-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
          <div {...listeners} className="p-1 bg-white dark:bg-gray-800 rounded shadow-sm cursor-grab">
            <GripVertical className="h-4 w-4 text-gray-400" />
          </div>
        </div>
        <AdCard ad={item.data} />
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className="relative group"
    >
      <div className="absolute top-2 left-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
        <div {...listeners} className="p-1 bg-white dark:bg-gray-800 rounded shadow-sm cursor-grab">
          <GripVertical className="h-4 w-4 text-gray-400" />
        </div>
      </div>
      <SubcategoryCard subcategory={item.data} countryName={countryName} />
    </div>
  );
}

function AdCard({ ad }: { ad: any }) {
  if (!ad.isActive) return null;

  return (
    <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
      <div className="p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-lg">إعلان مميز</h3>
          <span className="text-xs bg-white bg-opacity-20 px-2 py-1 rounded">
            مدفوع
          </span>
        </div>
        
        {ad.googleAdSense ? (
          <div 
            className="bg-white rounded p-4"
            dangerouslySetInnerHTML={{ __html: ad.adSenseCode }}
          />
        ) : ad.imageUrl ? (
          <div className="space-y-3">
            <img 
              src={ad.imageUrl} 
              alt="Ad"
              className="w-full h-32 object-cover rounded"
            />
            {ad.linkUrl && (
              <a
                href={ad.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-white text-orange-600 px-4 py-2 rounded font-medium hover:bg-gray-100 transition-colors"
                onClick={() => {
                  // Track ad click
                  fetch(`/api/admin/ads/${ad.id}/click`, { method: 'POST' });
                }}
              >
                اعرف المزيد
              </a>
            )}
          </div>
        ) : (
          <div className="bg-white bg-opacity-20 rounded p-4 text-center">
            <p className="text-sm">محتوى إعلاني</p>
          </div>
        )}
      </div>
    </div>
  );
}

function SubcategoryCard({ subcategory, countryName }: { subcategory: any; countryName: string }) {
  const [, setLocation] = useLocation();
  const { data: news = [], isLoading } = useQuery({
    queryKey: ['/api/news/subcategory', subcategory.id],
    queryFn: () => fetch(`/api/news/subcategory/${subcategory.id}?limit=5`).then(res => res.json()),
    staleTime: 30000,
    enabled: !!subcategory.id && subcategory.rssFeeds?.length > 0,
  });

  // Fetch RSS feeds for favicon handling
  const { data: feeds = [] } = useQuery({
    queryKey: ['/api/rss-feeds'],
    queryFn: () => fetch('/api/rss-feeds').then(res => res.json()),
    staleTime: 300000, // Cache for 5 minutes
  });

  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const publishedDate = new Date(dateString);
    const diffInMinutes = Math.floor((now.getTime() - publishedDate.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return "منذ دقائق";
    } else if (diffInMinutes < 1440) { // Less than 24 hours
      const hours = Math.floor(diffInMinutes / 60);
      return `منذ ${hours} ساعة`;
    } else if (diffInMinutes < 2880) { // Less than 48 hours
      return "منذ يوم";
    } else {
      const days = Math.floor(diffInMinutes / 1440);
      return `منذ ${days} أيام`;
    }
  };

  // Enhanced favicon logic from admin panel
  const getDomainForFavicon = (feedUrl: string, feedName: string): string => {
    // If subcategory has custom favicon domain, use it
    if (subcategory?.faviconDomain) {
      try {
        const customUrl = new URL(subcategory.faviconDomain);
        return customUrl.hostname;
      } catch {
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
        'CNN بالعربية': 'cnn.com',
        'CNN Arabic': 'cnn.com',
        'France 24': 'france24.com',
        'فرانس 24': 'france24.com',
        'قناة المملكة': 'www.almamlakatv.com',
        'Al Mamlaka TV': 'www.almamlakatv.com'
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
  };

  const renderSourceWithFavicon = (source: string) => {
    // Find the feed that matches this source
    const feed = feeds.find((f: any) => f.name === source);
    if (feed) {
      try {
        const faviconDomain = getDomainForFavicon(feed.url, feed.name);
        const faviconUrl = `https://www.google.com/s2/favicons?domain=${faviconDomain}&sz=16`;
        return (
          <div className="flex items-center gap-1">
            <img 
              src={faviconUrl} 
              alt={source}
              className="h-3 w-3 object-contain"
              onError={(e) => {
                const img = e.target as HTMLImageElement;
                img.style.display = 'none';
              }}
            />
            <span>{source}</span>
          </div>
        );
      } catch (error) {
        return <span>{source}</span>;
      }
    }
    return <span>{source}</span>;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-md transition-all duration-200">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-[#EC4E20] bg-opacity-10 rounded-lg">
            <Globe className="h-5 w-5 text-[#EC4E20]" />
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
            {subcategory.nameAr}
          </h3>
        </div>
        
        <div className="space-y-3">
          {subcategory.rssFeeds?.length === 0 ? (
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
                    {renderSourceWithFavicon(article.source)}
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

              if (isTranslated && article.osfoorAISummary) {
                return (
                  <LiveArabiaTooltip
                    key={article.id}
                    article={{
                      title: article.title,
                      source: article.source || '',
                      osfoorAISummary: article.osfoorAISummary,
                      isTranslated: article.isTranslated,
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
          )}
        </div>
      </div>
    </div>
  );
}

export function SortableSubcategoryGrid({ countryName, countryNameAr, countryId }: SortableSubcategoryGridProps) {
  const [, setLocation] = useLocation();
  const [items, setItems] = useState<SortableItem[]>([]);
  
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Fetch admin-controlled categories and subcategories 
  const { data: adminCountries = [], isLoading: adminCountriesLoading } = useQuery({
    queryKey: ['/api/admin/all-categories'],
    queryFn: () => fetch('/api/admin/all-categories').then(res => res.json()),
    staleTime: 30000,
  });

  // Fetch ad cards for this country
  const { data: adCards = [], isLoading: adCardsLoading } = useQuery({
    queryKey: ['/api/ads/active/card', countryId],
    queryFn: () => {
      const url = countryId 
        ? `/api/ads/active/card?countryId=${countryId}`
        : '/api/ads/active/card';
      return fetch(url).then(res => res.json());
    },
    staleTime: 30000,
  });

  useEffect(() => {
    if (adminCountriesLoading || adCardsLoading) return;

    // Filter to get only countries from the unified API response
    const countries = (adminCountries as any[]).filter((item: any) => item.type === 'country');
    
    // Find the specific country we're displaying
    const currentCountry = countries.find((item: any) => 
      item.name.toLowerCase() === countryNameAr.toLowerCase() ||
      item.nameEn?.toLowerCase() === countryName.toLowerCase()
    );

    // Filter only active subcategories that belong to this country
    const activeSubcategories = currentCountry?.subcategories?.filter((sub: any) => sub.isActive) || [];

    // Create sortable items array combining subcategories and ads
    const sortableItems: SortableItem[] = [];

    // Add subcategories
    activeSubcategories.forEach((subcategory: any) => {
      sortableItems.push({
        id: `subcategory-${subcategory.id}`,
        type: 'subcategory',
        data: subcategory,
        sortOrder: subcategory.sortOrder || 0,
      });
    });

    // Add ad cards
    adCards.forEach((ad: any) => {
      sortableItems.push({
        id: `ad-${ad.id}`,
        type: 'ad', 
        data: ad,
        sortOrder: ad.sortOrder || 0,
      });
    });

    // Sort by sortOrder
    sortableItems.sort((a, b) => a.sortOrder - b.sortOrder);
    
    setItems(sortableItems);
  }, [adminCountries, adCards, adminCountriesLoading, adCardsLoading, countryName, countryNameAr]);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (active.id !== over?.id) {
      setItems((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over?.id);

        const newItems = arrayMove(items, oldIndex, newIndex);
        
        // Update sort orders
        newItems.forEach((item, index) => {
          item.sortOrder = index;
        });

        // TODO: Send API calls to update sort orders in database
        updateSortOrders(newItems);

        return newItems;
      });
    }
  }

  const updateSortOrders = async (items: SortableItem[]) => {
    try {
      // Update subcategory sort orders
      const subcategoryUpdates = items
        .filter(item => item.type === 'subcategory')
        .map(item => ({
          id: parseInt(item.id.replace('subcategory-', '')),
          sortOrder: item.sortOrder
        }));

      // Update ad sort orders
      const adUpdates = items
        .filter(item => item.type === 'ad')
        .map(item => ({
          id: parseInt(item.id.replace('ad-', '')),
          sortOrder: item.sortOrder
        }));

      // Send updates to backend
      if (subcategoryUpdates.length > 0) {
        await fetch('/api/admin/subcategories/sort-order', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ updates: subcategoryUpdates })
        });
      }

      if (adUpdates.length > 0) {
        await fetch('/api/admin/ads/sort-order', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ updates: adUpdates })
        });
      }
    } catch (error) {
      console.error('Failed to update sort orders:', error);
    }
  };

  if (adminCountriesLoading || adCardsLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
        {[...Array(6)].map((_, i) => (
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

  if (items.length === 0) {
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

  return (
    <DndContext 
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext 
        items={items.map(item => item.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
          {items.map((item) => (
            <SortableItem 
              key={item.id} 
              item={item} 
              countryName={countryName}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}