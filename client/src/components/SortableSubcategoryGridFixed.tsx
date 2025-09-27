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
  return (
    <div className="block bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900 dark:to-orange-800 p-4 rounded-lg border border-orange-200 dark:border-orange-700 hover:border-orange-300 dark:hover:border-orange-600 transition-colors group">
      <div className="flex items-start gap-3">
        {ad.imageUrl && (
          <img 
            src={ad.imageUrl} 
            alt={ad.title}
            className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
            loading="lazy"
          />
        )}
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-orange-900 dark:text-orange-100 mb-1 line-clamp-2">
            {ad.title}
          </h3>
          {ad.description && (
            <p className="text-sm text-orange-700 dark:text-orange-300 line-clamp-2">
              {ad.description}
            </p>
          )}
          <div className="mt-2 text-xs text-orange-600 dark:text-orange-400">
            إعلان مدفوع
          </div>
        </div>
      </div>
    </div>
  );
}

function SubcategoryCard({ subcategory, countryName }: { subcategory: any; countryName: string }) {
  const [, setLocation] = useLocation();
  const getIconComponent = (iconName: string) => {
    if (iconName?.startsWith('favicon-')) {
      const domain = iconName.replace('favicon-', '');
      return (
        <img 
          src={`https://www.google.com/s2/favicons?sz=64&domain=${domain}`}
          alt=""
          className="h-5 w-5 filter"
          style={{
            filter: 'brightness(0) saturate(100%) invert(23%) sepia(69%) saturate(5869%) hue-rotate(350deg) brightness(89%) contrast(98%)'
          }}
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      );
    }
    
    return <Globe className="h-5 w-5 text-[#EC4E20]" />;
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) return 'منذ دقائق';
    if (diffInMinutes < 60 * 24) return `منذ ${Math.floor(diffInMinutes / 60)} ساعة`;
    if (diffInMinutes < 60 * 24 * 2) return 'منذ يوم';
    return `منذ ${Math.floor(diffInMinutes / (60 * 24))} أيام`;
  };

  const { data: news = [] } = useQuery({
    queryKey: ['/api/news/subcategory', subcategory.id],
    queryFn: () => fetch(`/api/news/subcategory/${subcategory.id}?limit=5`).then(res => res.json()),
    staleTime: 300000,
  });

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-md transition-all duration-200">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-[#EC4E20] bg-opacity-10 rounded-lg">
            {getIconComponent(subcategory.icon)}
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
            {subcategory.nameAr}
          </h3>
        </div>
      
        <div className="space-y-3">
          {news.length === 0 ? (
            <div className="text-xs text-gray-500 dark:text-gray-400 p-2">
              لا توجد أخبار متاحة حالياً
            </div>
          ) : (
            news.slice(0, 5).map((article: any) => {
              const isTranslated = article.originalTitle && article.originalTitle !== article.title;
              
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

    // Sort by sortOrder and set the items
    sortableItems.sort((a, b) => a.sortOrder - b.sortOrder);
    setItems(sortableItems);
  }, [adminCountries, adCards, countryName, countryNameAr, adminCountriesLoading, adCardsLoading]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    setItems((items) => {
      const oldIndex = items.findIndex(item => item.id === active.id);
      const newIndex = items.findIndex(item => item.id === over.id);
      
      const newItems = arrayMove(items, oldIndex, newIndex);
      
      // Update sort orders
      newItems.forEach((item, index) => {
        item.sortOrder = index;
      });

      // Send updates to backend
      newItems.forEach((item) => {
        if (item.type === 'subcategory') {
          fetch(`/api/admin/subcategories/${item.data.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sortOrder: item.sortOrder })
          });
        } else {
          fetch(`/api/ads/${item.data.id}`, {
            method: 'PATCH', 
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sortOrder: item.sortOrder })
          });
        }
      });

      return newItems;
    });
  };

  if (adminCountriesLoading || adCardsLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700 animate-pulse">
            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded mb-3"></div>
            <div className="space-y-2">
              {[...Array(3)].map((_, j) => (
                <div key={j} className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={items.map(item => item.id)} strategy={verticalListSortingStrategy}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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