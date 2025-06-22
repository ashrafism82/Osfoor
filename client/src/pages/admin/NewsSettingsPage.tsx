import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface RssFeed {
  id: number;
  name: string;
  url: string;
  categoryId: number;
  subcategoryId?: string; // Changed to string to match frontend subcategory IDs
  countryId?: number;
  keywords?: string[]; // Keywords for filtering articles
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
    ? categories.find((cat: Category) => cat.id === selectedPageId)
    : countries.find((country: Country) => country.id === selectedPageId);

  // Current subcategories
  const currentSubcategories = selectedPageType === "categories" && selectedPageId
    ? categorySubcategories[selectedPageId] || []
    : [];

  // Filter feeds based on current selection
  const currentFeeds = rssFeeds.filter((feed: RssFeed) => {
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
    mutationFn: (feedData: Partial<RssFeed>) => {
      const method = editingFeed ? 'PUT' : 'POST';
      const url = editingFeed ? `/api/rss-feeds/${editingFeed.id}` : '/api/rss-feeds';
      return apiRequest(url, {
        method,
        body: JSON.stringify(feedData),
        headers: { 'Content-Type': 'application/json' }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rss-feeds'] });
      resetForm();
    }
  });

  // Delete RSS feed mutation
  const deleteFeedMutation = useMutation({
    mutationFn: (feedId: number) => apiRequest(`/api/rss-feeds/${feedId}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rss-feeds'] });
    }
  });

  // Toggle feed status mutation
  const toggleFeedMutation = useMutation({
    mutationFn: ({ feedId, isActive }: { feedId: number, isActive: boolean }) => 
      apiRequest(`/api/rss-feeds/${feedId}`, {
        method: 'PUT',
        body: JSON.stringify({ isActive }),
        headers: { 'Content-Type': 'application/json' }
      }),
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
    <div className="p-6 max-w-6xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
          إعدادات الأخبار وتغذيات RSS
        </h1>

        {/* Page Type Selector */}
        <div className="mb-6">
          <div className="flex gap-4">
            <button
              onClick={() => {
                setSelectedPageType("categories");
                setSelectedPageId(null);
                setSelectedSubcategoryId(null);
                setSelectedCountryId(null);
              }}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                selectedPageType === "categories"
                  ? 'bg-[#EC4E20] text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              صفحات الفئات
            </button>
            <button
              onClick={() => {
                setSelectedPageType("countries");
                setSelectedPageId(null);
                setSelectedSubcategoryId(null);
                setSelectedCountryId(null);
              }}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                selectedPageType === "countries"
                  ? 'bg-[#EC4E20] text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              صفحات الدول
            </button>
          </div>
        </div>

        {/* Page Selector */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {selectedPageType === "categories" ? "اختر الفئة:" : "اختر الدولة:"}
          </label>
          {selectedPageType === "categories" ? (
            <select
              value={selectedPageId || ""}
              onChange={(e) => {
                const id = e.target.value ? parseInt(e.target.value) : null;
                setSelectedPageId(id);
                setSelectedSubcategoryId(null);
              }}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">-- اختر فئة --</option>
              {categories.map((category: Category) => (
                <option key={category.id} value={category.id}>{category.nameAr}</option>
              ))}
            </select>
          ) : (
            <select
              value={selectedCountryId || ""}
              onChange={(e) => setSelectedCountryId(e.target.value ? parseInt(e.target.value) : null)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">-- اختر دولة --</option>
              {countries.map((country: Country) => (
                <option key={country.id} value={country.id}>{country.nameAr}</option>
              ))}
            </select>
          )}
        </div>

        {/* Subcategory Selector for Categories */}
        {selectedPageType === "categories" && selectedPageId && currentSubcategories.length > 0 && (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              اختر التصنيف الفرعي (اختياري):
            </label>
            <select
              value={selectedSubcategoryId || ""}
              onChange={(e) => setSelectedSubcategoryId(e.target.value || null)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">-- التصنيف الرئيسي ({currentPageData?.nameAr}) --</option>
              {currentSubcategories.map(subcat => (
                <option key={subcat.id} value={subcat.id}>{subcat.nameAr}</option>
              ))}
            </select>
          </div>
        )}

        {/* Current Page Info */}
        {selectedPageId && currentPageData && (
          <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <h3 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
              الصفحة المحددة: {currentPageData.nameAr}
            </h3>
            {selectedSubcategoryId && (
              <p className="text-sm text-blue-700 dark:text-blue-300">
                التصنيف الفرعي: {currentSubcategories.find(s => s.id === selectedSubcategoryId)?.nameAr}
              </p>
            )}
          </div>
        )}

        {/* Add Feed Form */}
        {(selectedPageId || selectedCountryId) && (
          <div className="mb-6">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-[#EC4E20] text-white px-4 py-2 rounded-lg hover:bg-[#d63916] transition-colors"
            >
              {showAddForm ? 'إلغاء' : 'إضافة تغذية RSS جديدة'}
            </button>

            {showAddForm && (
              <form onSubmit={handleSubmit} className="mt-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      اسم المصدر:
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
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
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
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
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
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
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    >
                      <option value="ar">عربي</option>
                      <option value="en">إنجليزي</option>
                    </select>
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="submit"
                    disabled={addFeedMutation.isPending}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                  >
                    {addFeedMutation.isPending ? 'جار الحفظ...' : (editingFeed ? 'تحديث' : 'إضافة')}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Current Feeds List */}
        {(selectedPageId || selectedCountryId) && (
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              تغذيات RSS الحالية ({currentFeeds.length})
            </h3>

            {currentFeeds.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                لا توجد تغذيات RSS مكونة لهذه الصفحة
              </p>
            ) : (
              <div className="space-y-3">
                {currentFeeds.map((feed: RssFeed) => (
                  <div key={feed.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h4 className="font-medium text-gray-900 dark:text-white">{feed.name}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          feed.isActive 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                        }`}>
                          {feed.isActive ? 'نشط' : 'معطل'}
                        </span>
                        <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                          {feed.language === 'ar' ? 'عربي' : 'إنجليزي'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{feed.url}</p>
                      {feed.keywords && feed.keywords.length > 0 && (
                        <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                          الكلمات المفتاحية: {feed.keywords.join(', ')}
                        </p>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleFeedMutation.mutate({ feedId: feed.id, isActive: !feed.isActive })}
                        className={`px-3 py-1 rounded text-sm transition-colors ${
                          feed.isActive
                            ? 'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900 dark:text-red-200'
                            : 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900 dark:text-green-200'
                        }`}
                      >
                        {feed.isActive ? 'تعطيل' : 'تفعيل'}
                      </button>
                      <button
                        onClick={() => handleUpdateFeed(feed)}
                        className="bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-blue-900 dark:text-blue-200 px-3 py-1 rounded text-sm transition-colors"
                      >
                        تعديل
                      </button>
                      <button
                        onClick={() => deleteFeedMutation.mutate(feed.id)}
                        className="bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900 dark:text-red-200 px-3 py-1 rounded text-sm transition-colors"
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}