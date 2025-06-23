import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { 
  Search, Edit, Trash2, Plus, Save, GripVertical, Eye, X, Globe, Flag, 
  ChevronUp, ChevronDown, Info, Settings, Rss, Tag
} from "lucide-react";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { LoadingSpinner } from "../../components/LoadingSpinner";
import { useToast } from "../../hooks/use-toast";

interface Subcategory {
  id: number;
  name: string;
  nameAr: string;
  nameEn: string;
  description: string;
  categoryId: number;
  keywords: string[];
  isActive: boolean;
  sortOrder: number;
  rssFeeds: RssFeed[];
}

interface RssFeed {
  id: number;
  name: string;
  url: string;
  subcategoryId: number;
  countryId?: number;
  language: 'ar' | 'en';
  keywords: string[];
  isActive: boolean;
  updateFrequency: number;
  articlesCount: number;
  feedWeight: number;
  lastServed?: Date;
}

interface Category {
  id: number;
  name: string;
  nameAr: string;
  subcategories: Subcategory[];
}

interface Country {
  id: number;
  name: string;
  nameAr: string;
  code: string;
}

export default function NewsManagementCenterPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<number | null>(null);
  const [isEditingSubcategory, setIsEditingSubcategory] = useState(false);
  const [isEditingFeed, setIsEditingFeed] = useState(false);
  const [selectedFeedId, setSelectedFeedId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Form states
  const [subcategoryForm, setSubcategoryForm] = useState({
    name: "",
    nameAr: "",
    nameEn: "",
    description: "",
    keywords: [] as string[],
    isActive: true,
    sortOrder: 0
  });

  const [feedForm, setFeedForm] = useState({
    name: "",
    url: "",
    countryId: null as number | null,
    language: "ar" as 'ar' | 'en',
    keywords: [] as string[],
    isActive: true,
    updateFrequency: 30,
    feedWeight: 1.0
  });

  // API Queries
  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ["/api/admin/categories-with-subcategories"],
  });

  const { data: countries, isLoading: countriesLoading } = useQuery({
    queryKey: ["/api/countries"],
  });

  // Mutations
  const createSubcategoryMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/admin/subcategories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, categoryId: selectedCategoryId })
      });
      if (!response.ok) throw new Error("Failed to create subcategory");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/categories-with-subcategories"] });
      setIsEditingSubcategory(false);
      resetSubcategoryForm();
      toast({ title: "تم إنشاء التصنيف الفرعي بنجاح" });
    }
  });

  const updateSubcategoryMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch(`/api/admin/subcategories/${selectedSubcategoryId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error("Failed to update subcategory");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/categories-with-subcategories"] });
      setIsEditingSubcategory(false);
      resetSubcategoryForm();
      toast({ title: "تم تحديث التصنيف الفرعي بنجاح" });
    }
  });

  const deleteSubcategoryMutation = useMutation({
    mutationFn: async (subcategoryId: number) => {
      const response = await fetch(`/api/admin/subcategories/${subcategoryId}`, {
        method: "DELETE"
      });
      if (!response.ok) throw new Error("Failed to delete subcategory");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/categories-with-subcategories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/page-settings/main"] });
      setSelectedSubcategoryId(null);
      toast({ title: "تم حذف التصنيف الفرعي بنجاح" });
    }
  });

  const createFeedMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/admin/rss-feeds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, subcategoryId: selectedSubcategoryId })
      });
      if (!response.ok) throw new Error("Failed to create RSS feed");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/categories-with-subcategories"] });
      setIsEditingFeed(false);
      resetFeedForm();
      toast({ title: "تم إنشاء مصدر الأخبار بنجاح" });
    }
  });

  const updateFeedMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch(`/api/admin/rss-feeds/${selectedFeedId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error("Failed to update RSS feed");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/categories-with-subcategories"] });
      setIsEditingFeed(false);
      resetFeedForm();
      toast({ title: "تم تحديث مصدر الأخبار بنجاح" });
    }
  });

  const deleteFeedMutation = useMutation({
    mutationFn: async (feedId: number) => {
      const response = await fetch(`/api/admin/rss-feeds/${feedId}`, {
        method: "DELETE"
      });
      if (!response.ok) throw new Error("Failed to delete RSS feed");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/categories-with-subcategories"] });
      setSelectedFeedId(null);
      toast({ title: "تم حذف مصدر الأخبار بنجاح" });
    }
  });

  const reorderSubcategoriesMutation = useMutation({
    mutationFn: async (data: { subcategoryId: number; newOrder: number }[]) => {
      const response = await fetch("/api/admin/subcategories/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates: data })
      });
      if (!response.ok) throw new Error("Failed to reorder subcategories");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/categories-with-subcategories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/page-settings/main"] });
      toast({ title: "تم تحديث ترتيب التصنيفات الفرعية" });
    }
  });

  // Helper functions
  const resetSubcategoryForm = () => {
    setSubcategoryForm({
      name: "",
      nameAr: "",
      nameEn: "",
      description: "",
      keywords: [],
      isActive: true,
      sortOrder: 0
    });
  };

  const resetFeedForm = () => {
    setFeedForm({
      name: "",
      url: "",
      countryId: null,
      language: "ar",
      keywords: [],
      isActive: true,
      updateFrequency: 30,
      feedWeight: 1.0
    });
  };

  const handleEditSubcategory = (subcategory: Subcategory) => {
    setSelectedSubcategoryId(subcategory.id);
    setSubcategoryForm({
      name: subcategory.name,
      nameAr: subcategory.nameAr,
      nameEn: subcategory.nameEn,
      description: subcategory.description,
      keywords: subcategory.keywords,
      isActive: subcategory.isActive,
      sortOrder: subcategory.sortOrder
    });
    setIsEditingSubcategory(true);
  };

  const handleEditFeed = (feed: RssFeed) => {
    setSelectedFeedId(feed.id);
    setFeedForm({
      name: feed.name,
      url: feed.url,
      countryId: feed.countryId || null,
      language: feed.language,
      keywords: feed.keywords,
      isActive: feed.isActive,
      updateFrequency: feed.updateFrequency,
      feedWeight: feed.feedWeight
    });
    setIsEditingFeed(true);
  };

  const handleKeywordChange = (value: string, type: 'subcategory' | 'feed') => {
    const keywords = value.split(',').map(k => k.trim()).filter(k => k);
    if (type === 'subcategory') {
      setSubcategoryForm(prev => ({ ...prev, keywords }));
    } else {
      setFeedForm(prev => ({ ...prev, keywords }));
    }
  };

  if (categoriesLoading || countriesLoading) {
    return <LoadingSpinner />;
  }

  const selectedCategory = categories?.find((c: Category) => c.id === selectedCategoryId);
  const selectedSubcategory = selectedCategory?.subcategories?.find((s: Subcategory) => s.id === selectedSubcategoryId);

  return (
    <AdminDashboard>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">مركز إدارة الأخبار</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                إدارة التصنيفات الفرعية ومصادر الأخبار (مصدر الحقيقة الوحيد)
              </p>
            </div>
            
            <div className="flex items-center space-x-3 rtl:space-x-reverse">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="البحث في التصنيفات والمصادر..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
              <div className="flex items-center">
                <Globe className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                <div className="mr-3">
                  <p className="text-sm font-medium text-blue-600 dark:text-blue-400">إجمالي التصنيفات</p>
                  <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">{categories?.length || 0}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
              <div className="flex items-center">
                <Tag className="w-8 h-8 text-green-600 dark:text-green-400" />
                <div className="mr-3">
                  <p className="text-sm font-medium text-green-600 dark:text-green-400">التصنيفات الفرعية</p>
                  <p className="text-2xl font-bold text-green-900 dark:text-green-100">
                    {categories?.reduce((total: number, cat: Category) => total + (cat.subcategories?.length || 0), 0) || 0}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
              <div className="flex items-center">
                <Rss className="w-8 h-8 text-orange-600 dark:text-orange-400" />
                <div className="mr-3">
                  <p className="text-sm font-medium text-orange-600 dark:text-orange-400">مصادر الأخبار</p>
                  <p className="text-2xl font-bold text-orange-900 dark:text-orange-100">
                    {categories?.reduce((total: number, cat: Category) => 
                      total + (cat.subcategories?.reduce((subTotal: number, sub: Subcategory) => 
                        subTotal + (sub.rssFeeds?.length || 0), 0) || 0), 0) || 0}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
              <div className="flex items-center">
                <Settings className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                <div className="mr-3">
                  <p className="text-sm font-medium text-purple-600 dark:text-purple-400">المصادر النشطة</p>
                  <p className="text-2xl font-bold text-purple-900 dark:text-purple-100">
                    {categories?.reduce((total: number, cat: Category) => 
                      total + (cat.subcategories?.reduce((subTotal: number, sub: Subcategory) => 
                        subTotal + (sub.rssFeeds?.filter(feed => feed.isActive).length || 0), 0) || 0), 0) || 0}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Categories List */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">التصنيفات الرئيسية</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {categories?.map((category: Category) => (
                <div
                  key={category.id}
                  onClick={() => {
                    setSelectedCategoryId(category.id);
                    setSelectedSubcategoryId(null);
                  }}
                  className={`p-3 rounded-lg cursor-pointer transition-colors ${
                    selectedCategoryId === category.id
                      ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-700'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white">{category.nameAr}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{category.name}</p>
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {category.subcategories?.length || 0} فرعي
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Subcategories Management */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">التصنيفات الفرعية</h2>
              {selectedCategoryId && (
                <button
                  onClick={() => {
                    setIsEditingSubcategory(true);
                    setSelectedSubcategoryId(null);
                    resetSubcategoryForm();
                  }}
                  className="flex items-center px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  <Plus className="w-4 h-4 ml-1" />
                  إضافة فرعي
                </button>
              )}
            </div>

            {!selectedCategoryId ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                اختر تصنيفاً رئيسياً لعرض التصنيفات الفرعية
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {selectedCategory?.subcategories?.map((subcategory: Subcategory) => (
                  <div
                    key={subcategory.id}
                    className={`p-3 rounded-lg border transition-colors ${
                      selectedSubcategoryId === subcategory.id
                        ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700'
                        : 'hover:bg-gray-50 dark:hover:bg-gray-700 border-gray-200 dark:border-gray-600'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div 
                        className="flex-1 cursor-pointer"
                        onClick={() => setSelectedSubcategoryId(subcategory.id)}
                      >
                        <h3 className="font-medium text-gray-900 dark:text-white">{subcategory.nameAr}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{subcategory.nameEn}</p>
                        <div className="flex items-center space-x-2 rtl:space-x-reverse mt-1">
                          <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
                            {subcategory.rssFeeds?.length || 0} مصدر
                          </span>
                          {!subcategory.isActive && (
                            <span className="text-xs bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 px-2 py-1 rounded">
                              غير نشط
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-1 rtl:space-x-reverse">
                        <button
                          onClick={() => handleEditSubcategory(subcategory)}
                          className="p-1 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteSubcategoryMutation.mutate(subcategory.id)}
                          className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* RSS Feeds Management */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">مصادر الأخبار RSS</h2>
              {selectedSubcategoryId && (
                <button
                  onClick={() => {
                    setIsEditingFeed(true);
                    setSelectedFeedId(null);
                    resetFeedForm();
                  }}
                  className="flex items-center px-3 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  <Plus className="w-4 h-4 ml-1" />
                  إضافة مصدر
                </button>
              )}
            </div>

            {!selectedSubcategoryId ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                اختر تصنيفاً فرعياً لعرض مصادر الأخبار
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {selectedSubcategory?.rssFeeds?.map((feed: RssFeed) => (
                  <div
                    key={feed.id}
                    className="p-3 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900 dark:text-white">{feed.name}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{feed.url}</p>
                        <div className="flex items-center space-x-2 rtl:space-x-reverse mt-1">
                          <span className={`text-xs px-2 py-1 rounded ${
                            feed.language === 'ar' 
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200'
                              : 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200'
                          }`}>
                            {feed.language === 'ar' ? 'عربي' : 'إنجليزي'}
                          </span>
                          <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 px-2 py-1 rounded">
                            {feed.articlesCount || 0} مقال
                          </span>
                          <span className="text-xs bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-200 px-2 py-1 rounded">
                            وزن: {feed.feedWeight}
                          </span>
                          {!feed.isActive && (
                            <span className="text-xs bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 px-2 py-1 rounded">
                              غير نشط
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-1 rtl:space-x-reverse">
                        <button
                          onClick={() => handleEditFeed(feed)}
                          className="p-1 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteFeedMutation.mutate(feed.id)}
                          className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Subcategory Form Modal */}
        {isEditingSubcategory && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full mx-4 max-h-96 overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {selectedSubcategoryId ? 'تعديل التصنيف الفرعي' : 'إضافة تصنيف فرعي'}
                  </h3>
                  <button
                    onClick={() => setIsEditingSubcategory(false)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (selectedSubcategoryId) {
                      updateSubcategoryMutation.mutate(subcategoryForm);
                    } else {
                      createSubcategoryMutation.mutate(subcategoryForm);
                    }
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      الاسم العربي
                    </label>
                    <input
                      type="text"
                      value={subcategoryForm.nameAr}
                      onChange={(e) => setSubcategoryForm(prev => ({ ...prev, nameAr: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      الاسم الإنجليزي
                    </label>
                    <input
                      type="text"
                      value={subcategoryForm.nameEn}
                      onChange={(e) => setSubcategoryForm(prev => ({ ...prev, nameEn: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      الوصف
                    </label>
                    <textarea
                      value={subcategoryForm.description}
                      onChange={(e) => setSubcategoryForm(prev => ({ ...prev, description: e.target.value }))}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      الكلمات المفتاحية (مفصولة بفواصل)
                    </label>
                    <input
                      type="text"
                      value={subcategoryForm.keywords.join(', ')}
                      onChange={(e) => handleKeywordChange(e.target.value, 'subcategory')}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                      placeholder="سياسة, أخبار, تحليل"
                    />
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="subcategory-active"
                      checked={subcategoryForm.isActive}
                      onChange={(e) => setSubcategoryForm(prev => ({ ...prev, isActive: e.target.checked }))}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor="subcategory-active" className="mr-2 text-sm text-gray-700 dark:text-gray-300">
                      نشط
                    </label>
                  </div>

                  <div className="flex justify-end space-x-3 rtl:space-x-reverse pt-4">
                    <button
                      type="button"
                      onClick={() => setIsEditingSubcategory(false)}
                      className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-600 hover:bg-gray-200 dark:hover:bg-gray-500 rounded-lg font-medium transition-colors"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      disabled={createSubcategoryMutation.isPending || updateSubcategoryMutation.isPending}
                      className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                    >
                      {createSubcategoryMutation.isPending || updateSubcategoryMutation.isPending ? 'جاري الحفظ...' : 'حفظ'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* RSS Feed Form Modal */}
        {isEditingFeed && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full mx-4 max-h-96 overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {selectedFeedId ? 'تعديل مصدر الأخبار' : 'إضافة مصدر أخبار'}
                  </h3>
                  <button
                    onClick={() => setIsEditingFeed(false)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (selectedFeedId) {
                      updateFeedMutation.mutate(feedForm);
                    } else {
                      createFeedMutation.mutate(feedForm);
                    }
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      اسم المصدر
                    </label>
                    <input
                      type="text"
                      value={feedForm.name}
                      onChange={(e) => setFeedForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      رابط RSS
                    </label>
                    <input
                      type="url"
                      value={feedForm.url}
                      onChange={(e) => setFeedForm(prev => ({ ...prev, url: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      اللغة
                    </label>
                    <select
                      value={feedForm.language}
                      onChange={(e) => setFeedForm(prev => ({ ...prev, language: e.target.value as 'ar' | 'en' }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="ar">العربية</option>
                      <option value="en">الإنجليزية</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      الدولة (اختياري)
                    </label>
                    <select
                      value={feedForm.countryId || ''}
                      onChange={(e) => setFeedForm(prev => ({ ...prev, countryId: e.target.value ? parseInt(e.target.value) : null }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">عام</option>
                      {countries?.map((country: Country) => (
                        <option key={country.id} value={country.id}>
                          {country.nameAr}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      وزن المصدر (للتناوب المرجح)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      max="10"
                      value={feedForm.feedWeight}
                      onChange={(e) => setFeedForm(prev => ({ ...prev, feedWeight: parseFloat(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      تكرار التحديث (دقائق)
                    </label>
                    <input
                      type="number"
                      min="5"
                      max="1440"
                      value={feedForm.updateFrequency}
                      onChange={(e) => setFeedForm(prev => ({ ...prev, updateFrequency: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      الكلمات المفتاحية (مفصولة بفواصل)
                    </label>
                    <input
                      type="text"
                      value={feedForm.keywords.join(', ')}
                      onChange={(e) => handleKeywordChange(e.target.value, 'feed')}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                      placeholder="سياسة, أخبار, تحليل"
                    />
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="feed-active"
                      checked={feedForm.isActive}
                      onChange={(e) => setFeedForm(prev => ({ ...prev, isActive: e.target.checked }))}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor="feed-active" className="mr-2 text-sm text-gray-700 dark:text-gray-300">
                      نشط
                    </label>
                  </div>

                  <div className="flex justify-end space-x-3 rtl:space-x-reverse pt-4">
                    <button
                      type="button"
                      onClick={() => setIsEditingFeed(false)}
                      className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-600 hover:bg-gray-200 dark:hover:bg-gray-500 rounded-lg font-medium transition-colors"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      disabled={createFeedMutation.isPending || updateFeedMutation.isPending}
                      className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                    >
                      {createFeedMutation.isPending || updateFeedMutation.isPending ? 'جاري الحفظ...' : 'حفظ'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminDashboard>
  );
}