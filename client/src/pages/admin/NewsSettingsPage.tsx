import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { PlusIcon, EditIcon, TrashIcon, SettingsIcon, FilterIcon, ToggleLeftIcon, ToggleRightIcon } from 'lucide-react';

interface RssFeed {
  id: number;
  name: string;
  url: string;
  categoryId: number;
  subcategoryId?: string;
  countryId?: number;
  keywords?: string[];
  isActive: boolean;
  language: 'ar' | 'en';
}

interface Category {
  id: number;
  name: string;
  nameAr: string;
}

interface FrontendSubcategory {
  id: string;
  nameAr: string;
  nameEn: string;
  description: string;
}

interface Country {
  id: number;
  name: string;
  nameAr: string;
  code: string;
}

// Define subcategories for all topic pages - using actual RSS feed subcategory IDs from database
const categorySubcategories: Record<number, FrontendSubcategory[]> = {
  // Politics (1) - actual RSS feed subcategories
  1: [
    { id: '951', nameAr: 'بلاد الشام', nameEn: 'Levant', description: 'أخبار من سوريا والأردن ولبنان وفلسطين' },
    { id: '952', nameAr: 'مجلس التعاون الخليجي', nameEn: 'GCC', description: 'أخبار دول الخليج العربي' },
    { id: '953', nameAr: 'شمال أفريقيا', nameEn: 'North Africa', description: 'أخبار من المغرب وتونس والجزائر وليبيا' },
    { id: '954', nameAr: 'الجزيرة العربية', nameEn: 'Arabia', description: 'أخبار من الجزيرة العربية' }
  ],
  // Sports (2) - actual RSS feed subcategories
  2: [
    { id: '955', nameAr: 'كرة القدم', nameEn: 'Football', description: 'أخبار كرة القدم المحلية والعالمية' },
    { id: '956', nameAr: 'كرة السلة', nameEn: 'Basketball', description: 'أخبار كرة السلة' },
    { id: '957', nameAr: 'الألعاب الأولمبية', nameEn: 'Olympics', description: 'أخبار الألعاب الأولمبية' },
    { id: '958', nameAr: 'الفورمولا 1', nameEn: 'Formula 1', description: 'أخبار سباقات الفورمولا 1' }
  ],
  // Technology (3) - actual RSS feed subcategories
  3: [
    { id: '959', nameAr: 'الذكاء الاصطناعي', nameEn: 'Artificial Intelligence', description: 'أخبار الذكاء الاصطناعي' },
    { id: '960', nameAr: 'الهواتف المحمولة', nameEn: 'Mobile Phones', description: 'أخبار الهواتف الذكية' },
    { id: '961', nameAr: 'الإنترنت', nameEn: 'Internet', description: 'أخبار الإنترنت والويب' },
    { id: '962', nameAr: 'الألعاب', nameEn: 'Gaming', description: 'أخبار الألعاب الإلكترونية' }
  ],
  // Business (4) - actual RSS feed subcategories
  4: [
    { id: '963', nameAr: 'الأسواق', nameEn: 'Markets', description: 'أخبار الأسواق المالية' },
    { id: '964', nameAr: 'الاقتصاد', nameEn: 'Economy', description: 'أخبار الاقتصاد العالمي' },
    { id: '965', nameAr: 'الشركات الناشئة', nameEn: 'Startups', description: 'أخبار الشركات الناشئة' },
    { id: '966', nameAr: 'الطاقة', nameEn: 'Energy', description: 'أخبار قطاع الطاقة' }
  ],
  // Health (5) - actual RSS feed subcategories
  5: [
    { id: '967', nameAr: 'الأخبار الطبية', nameEn: 'Medical News', description: 'آخر الأخبار الطبية' },
    { id: '968', nameAr: 'الصحة العامة', nameEn: 'Public Health', description: 'أخبار الصحة العامة' },
    { id: '969', nameAr: 'التغذية', nameEn: 'Nutrition', description: 'أخبار التغذية والحمية' },
    { id: '970', nameAr: 'علم النفس', nameEn: 'Psychology', description: 'أخبار علم النفس والصحة النفسية' }
  ],
  // Entertainment (6) - actual RSS feed subcategories
  6: [
    { id: '971', nameAr: 'السينما', nameEn: 'Cinema', description: 'أخبار السينما والأفلام' },
    { id: '972', nameAr: 'الموسيقى', nameEn: 'Music', description: 'أخبار الموسيقى والفنانين' },
    { id: '973', nameAr: 'المشاهير', nameEn: 'Celebrities', description: 'أخبار المشاهير والنجوم' },
    { id: '974', nameAr: 'التلفزيون', nameEn: 'Television', description: 'أخبار التلفزيون والمسلسلات' }
  ],
  // Religion (7) - actual RSS feed subcategories
  7: [
    { id: '975', nameAr: 'الإسلام', nameEn: 'Islam', description: 'أخبار إسلامية' },
    { id: '976', nameAr: 'المسيحية', nameEn: 'Christianity', description: 'أخبار مسيحية' },
    { id: '977', nameAr: 'الأديان العامة', nameEn: 'General Religion', description: 'أخبار الأديان المختلفة' },
    { id: '978', nameAr: 'الفاتيكان', nameEn: 'Vatican', description: 'أخبار الفاتيكان' }
  ],
  // Science (8) - actual RSS feed subcategories
  8: [
    { id: '979', nameAr: 'الفضاء', nameEn: 'Space', description: 'أخبار الفضاء والفلك' },
    { id: '980', nameAr: 'البيئة', nameEn: 'Environment', description: 'أخبار البيئة والمناخ' },
    { id: '981', nameAr: 'البحوث العلمية', nameEn: 'Scientific Research', description: 'آخر البحوث والاكتشافات' },
    { id: '982', nameAr: 'المناخ', nameEn: 'Climate', description: 'أخبار المناخ والطقس' }
  ],
  // Culture (9) - actual RSS feed subcategories
  9: [
    { id: '983', nameAr: 'الفنون', nameEn: 'Arts', description: 'أخبار الفنون والإبداع' },
    { id: '984', nameAr: 'الأدب', nameEn: 'Literature', description: 'أخبار الأدب والكتابة' },
    { id: '985', nameAr: 'التراث', nameEn: 'Heritage', description: 'أخبار التراث والثقافة الشعبية' },
    { id: '986', nameAr: 'المهرجانات', nameEn: 'Festivals', description: 'أخبار المهرجانات الثقافية' }
  ]
};

export default function NewsSettingsPage() {
  const queryClient = useQueryClient();
  const [selectedPageType, setSelectedPageType] = useState<"categories" | "countries">("categories");
  const [selectedPageId, setSelectedPageId] = useState<number | null>(null);
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<string | null>(null);
  const [selectedCountryId, setSelectedCountryId] = useState<number | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingFeed, setEditingFeed] = useState<RssFeed | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    url: '',
    keywords: '',
    language: 'ar' as 'ar' | 'en'
  });

  // Fetch categories
  const { data: categories = [] } = useQuery({
    queryKey: ['/api/categories'],
  });

  // Fetch countries
  const { data: countries = [] } = useQuery({
    queryKey: ['/api/countries'],
  });

  // Fetch RSS feeds
  const { data: rssFeeds = [] } = useQuery({
    queryKey: ['/api/rss-feeds'],
  });

  // Current page data
  const currentPageData = selectedPageType === "categories" 
    ? (categories as Category[]).find((cat: Category) => cat.id === selectedPageId)
    : (countries as Country[]).find((country: Country) => country.id === selectedPageId);

  // Current subcategories
  const currentSubcategories = selectedPageType === "categories" && selectedPageId
    ? categorySubcategories[selectedPageId] || []
    : [];

  // Filter feeds based on current selection
  const currentFeeds = (rssFeeds as RssFeed[]).filter((feed: RssFeed) => {
    if (selectedPageType === "categories" && selectedPageId) {
      if (selectedSubcategoryId) {
        return feed.categoryId === selectedPageId && feed.subcategoryId === selectedSubcategoryId;
      }
      return feed.categoryId === selectedPageId && !feed.subcategoryId;
    }
    if (selectedPageType === "countries" && selectedCountryId) {
      return feed.countryId === selectedCountryId;
    }
    return false;
  });

  // Add/Update RSS feed mutation
  const addFeedMutation = useMutation({
    mutationFn: async (feedData: Partial<RssFeed>) => {
      const method = editingFeed ? 'PUT' : 'POST';
      const url = editingFeed ? `/api/rss-feeds/${editingFeed.id}` : '/api/rss-feeds';
      const response = await fetch(url, {
        method,
        body: JSON.stringify(feedData),
        headers: { 'Content-Type': 'application/json' }
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rss-feeds'] });
      resetForm();
    }
  });

  // Delete RSS feed mutation
  const deleteFeedMutation = useMutation({
    mutationFn: async (feedId: number) => {
      const response = await fetch(`/api/rss-feeds/${feedId}`, { method: 'DELETE' });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rss-feeds'] });
    }
  });

  // Toggle feed status mutation
  const toggleFeedMutation = useMutation({
    mutationFn: async ({ feedId, isActive }: { feedId: number, isActive: boolean }) => {
      const response = await fetch(`/api/rss-feeds/${feedId}`, {
        method: 'PUT',
        body: JSON.stringify({ isActive }),
        headers: { 'Content-Type': 'application/json' }
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rss-feeds'] });
    }
  });

  const resetForm = () => {
    setFormData({ name: '', url: '', keywords: '', language: 'ar' });
    setShowAddForm(false);
    setEditingFeed(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const feedData = {
      name: formData.name,
      url: formData.url,
      keywords: formData.keywords ? formData.keywords.split(',').map(k => k.trim()) : [],
      language: formData.language,
      isActive: true,
      ...(selectedPageType === "categories" && selectedPageId && {
        categoryId: selectedPageId,
        ...(selectedSubcategoryId && { subcategoryId: selectedSubcategoryId })
      }),
      ...(selectedPageType === "countries" && selectedCountryId && {
        countryId: selectedCountryId
      })
    };

    addFeedMutation.mutate(feedData);
  };

  const handleEdit = (feed: RssFeed) => {
    setEditingFeed(feed);
    setFormData({
      name: feed.name,
      url: feed.url,
      keywords: feed.keywords?.join(', ') || '',
      language: feed.language
    });
    setShowAddForm(true);
  };

  const handleUpdateFeed = (feed: RssFeed) => {
    // Update subcategory selection to match the feed being edited
    if (feed.subcategoryId && selectedPageType === "categories") {
      const subcategoryExists = currentSubcategories.find((s: FrontendSubcategory) => s.id === selectedSubcategoryId);
      if (!subcategoryExists && feed.subcategoryId) {
        setSelectedSubcategoryId(feed.subcategoryId);
      }
    }
    handleEdit(feed);
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center">
            <SettingsIcon className="h-6 w-6 ml-3 text-[#EC4E20]" />
            إعدادات الأخبار وتغذيات RSS
          </h2>
          <div className="flex space-x-3 space-x-reverse">
            <button 
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-4 py-2 bg-[#EC4E20] text-white rounded-md hover:bg-[#FF9505] flex items-center transition-colors"
              disabled={!selectedPageId && !selectedCountryId}
            >
              <PlusIcon className="h-5 w-5 ml-2" />
              إضافة تغذية RSS جديدة
            </button>
          </div>
        </div>
      </div>

      {/* Filters Section */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow mb-6">
        <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-4">تصفية وتحديد الصفحات</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Page Type Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">نوع الصفحة</label>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setSelectedPageType("categories");
                  setSelectedPageId(null);
                  setSelectedSubcategoryId(null);
                  setSelectedCountryId(null);
                }}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  selectedPageType === "categories"
                    ? 'bg-[#EC4E20] text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200'
                }`}
              >
                الفئات
              </button>
              <button
                onClick={() => {
                  setSelectedPageType("countries");
                  setSelectedPageId(null);
                  setSelectedSubcategoryId(null);
                  setSelectedCountryId(null);
                }}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  selectedPageType === "countries"
                    ? 'bg-[#EC4E20] text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200'
                }`}
              >
                الدول
              </button>
            </div>
          </div>

          {/* Page Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {selectedPageType === "categories" ? "الفئة" : "الدولة"}
            </label>
            {selectedPageType === "categories" ? (
              <select
                value={selectedPageId || ""}
                onChange={(e) => {
                  const id = e.target.value ? parseInt(e.target.value) : null;
                  setSelectedPageId(id);
                  setSelectedSubcategoryId(null);
                }}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#EC4E20]"
              >
                <option value="">جميع الفئات</option>
                {(categories as Category[]).map((category: Category) => (
                  <option key={category.id} value={category.id}>{category.nameAr}</option>
                ))}
              </select>
            ) : (
              <select
                value={selectedCountryId || ""}
                onChange={(e) => setSelectedCountryId(e.target.value ? parseInt(e.target.value) : null)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#EC4E20]"
              >
                <option value="">جميع الدول</option>
                {(countries as Country[]).map((country: Country) => (
                  <option key={country.id} value={country.id}>{country.nameAr}</option>
                ))}
              </select>
            )}
          </div>

          {/* Subcategory Selector */}
          {selectedPageType === "categories" && selectedPageId && currentSubcategories.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                التصنيف الفرعي
              </label>
              <select
                value={selectedSubcategoryId || ""}
                onChange={(e) => setSelectedSubcategoryId(e.target.value || null)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#EC4E20]"
              >
                <option value="">-- التصنيف الرئيسي ({currentPageData?.nameAr}) --</option>
                {currentSubcategories.map(subcat => (
                  <option key={subcat.id} value={subcat.id}>{subcat.nameAr}</option>
                ))}
              </select>
            </div>
          )}

          {/* Current Selection Info */}
          {selectedPageId && currentPageData && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                الصفحة المحددة:
              </label>
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md border border-blue-200 dark:border-blue-800">
                <p className="font-medium text-blue-900 dark:text-blue-100 text-sm">
                  {currentPageData.nameAr}
                </p>
                {selectedSubcategoryId && (
                  <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                    {currentSubcategories.find(s => s.id === selectedSubcategoryId)?.nameAr}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Feed Form */}
      {(selectedPageId || selectedCountryId) && showAddForm && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow mb-6">
          <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-4">
            {editingFeed ? 'تعديل تغذية RSS' : 'إضافة تغذية RSS جديدة'}
          </h3>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  اسم المصدر:
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#EC4E20]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  رابط RSS:
                </label>
                <input
                  type="url"
                  value={formData.url}
                  onChange={(e) => setFormData({...formData, url: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#EC4E20]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  الكلمات المفتاحية (مفصولة بفواصل):
                </label>
                <input
                  type="text"
                  value={formData.keywords}
                  onChange={(e) => setFormData({...formData, keywords: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#EC4E20]"
                  placeholder="سياسة، اقتصاد، رياضة"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  اللغة:
                </label>
                <select
                  value={formData.language}
                  onChange={(e) => setFormData({...formData, language: e.target.value as 'ar' | 'en'})}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#EC4E20]"
                >
                  <option value="ar">عربي</option>
                  <option value="en">إنجليزي</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="submit"
                disabled={addFeedMutation.isPending}
                className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center"
              >
                {addFeedMutation.isPending ? 'جار الحفظ...' : (editingFeed ? 'تحديث' : 'إضافة')}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600 transition-colors"
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Current Feeds List */}
      {(selectedPageId || selectedCountryId) && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              تغذيات RSS الحالية ({currentFeeds.length})
            </h3>
          </div>

          {currentFeeds.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-gray-500 dark:text-gray-400">
                لا توجد تغذيات RSS مكونة لهذه الصفحة
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600 dark:text-gray-300">
                      اسم المصدر
                    </th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600 dark:text-gray-300">
                      الرابط
                    </th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600 dark:text-gray-300">
                      اللغة
                    </th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600 dark:text-gray-300">
                      الحالة
                    </th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600 dark:text-gray-300">
                      الإجراءات
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {currentFeeds.map((feed: RssFeed) => (
                    <tr key={feed.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {feed.name}
                        </div>
                        {feed.keywords && feed.keywords.length > 0 && (
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            الكلمات المفتاحية: {feed.keywords.join(', ')}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 max-w-xs truncate">
                        {feed.url}
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                          {feed.language === 'ar' ? 'عربي' : 'إنجليزي'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => toggleFeedMutation.mutate({ feedId: feed.id, isActive: !feed.isActive })}
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                            feed.isActive 
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 hover:bg-green-200 dark:hover:bg-green-800'
                              : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 hover:bg-red-200 dark:hover:bg-red-800'
                          }`}
                        >
                          {feed.isActive ? (
                            <>
                              <ToggleRightIcon className="h-3 w-3 ml-1" />
                              نشط
                            </>
                          ) : (
                            <>
                              <ToggleLeftIcon className="h-3 w-3 ml-1" />
                              معطل
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex space-x-2 space-x-reverse">
                          <button
                            onClick={() => handleUpdateFeed(feed)}
                            className="text-gray-400 hover:text-blue-500 transition-colors"
                          >
                            <EditIcon className="h-5 w-5" />
                          </button>
                          <button
                            onClick={() => deleteFeedMutation.mutate(feed.id)}
                            className="text-gray-400 hover:text-red-500 transition-colors"
                          >
                            <TrashIcon className="h-5 w-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}