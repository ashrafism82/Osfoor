import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { 
  Search, Edit, Trash2, Plus, Save, GripVertical, Eye, X, Globe, Flag, 
  ChevronUp, ChevronDown, Info 
} from "lucide-react";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { LoadingSpinner } from "../../components/LoadingSpinner";
import { useToast } from "../../hooks/use-toast";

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

// Define subcategories for all topic pages - 8 subcategories each
const categorySubcategories: Record<number, FrontendSubcategory[]> = {
  // Politics (1)
  1: [
    { id: 'domestic', nameAr: 'السياسة المحلية', nameEn: 'Domestic Politics', description: 'أخبار السياسة المحلية والحكومة' },
    { id: 'regional', nameAr: 'السياسة الإقليمية', nameEn: 'Regional Politics', description: 'أخبار سياسية إقليمية' },
    { id: 'international', nameAr: 'السياسة الدولية', nameEn: 'International Politics', description: 'أخبار السياسة العالمية' },
    { id: 'elections', nameAr: 'الانتخابات', nameEn: 'Elections', description: 'أخبار الانتخابات والاستفتاءات' },
    { id: 'diplomacy', nameAr: 'الدبلوماسية', nameEn: 'Diplomacy', description: 'أخبار دبلوماسية وعلاقات خارجية' },
    { id: 'security', nameAr: 'الأمن والدفاع', nameEn: 'Security & Defense', description: 'أخبار الأمن والدفاع' },
    { id: 'parliament', nameAr: 'البرلمان', nameEn: 'Parliament', description: 'أخبار البرلمان والتشريع' },
    { id: 'analysis', nameAr: 'تحليل سياسي', nameEn: 'Political Analysis', description: 'تحليلات وآراء سياسية' }
  ],
  // Sports (2)
  2: [
    { id: 'football', nameAr: 'كرة القدم', nameEn: 'Football', description: 'أخبار كرة القدم المحلية والعالمية' },
    { id: 'basketball', nameAr: 'كرة السلة', nameEn: 'Basketball', description: 'أخبار كرة السلة' },
    { id: 'olympics', nameAr: 'الألعاب الأولمبية', nameEn: 'Olympics', description: 'أخبار الألعاب الأولمبية' },
    { id: 'formula1', nameAr: 'الفورمولا 1', nameEn: 'Formula 1', description: 'أخبار سباقات الفورمولا 1' },
    { id: 'tennis', nameAr: 'التنس', nameEn: 'Tennis', description: 'أخبار التنس العالمي' },
    { id: 'athletics', nameAr: 'ألعاب القوى', nameEn: 'Athletics', description: 'أخبار ألعاب القوى' },
    { id: 'swimming', nameAr: 'السباحة', nameEn: 'Swimming', description: 'أخبار السباحة والرياضات المائية' },
    { id: 'local-sports', nameAr: 'الرياضة المحلية', nameEn: 'Local Sports', description: 'أخبار الرياضة المحلية' }
  ],
  // Technology (3)
  3: [
    { id: 'ai', nameAr: 'الذكاء الاصطناعي', nameEn: 'Artificial Intelligence', description: 'أخبار الذكاء الاصطناعي' },
    { id: 'mobile', nameAr: 'الهواتف المحمولة', nameEn: 'Mobile Phones', description: 'أخبار الهواتف الذكية' },
    { id: 'internet', nameAr: 'الإنترنت', nameEn: 'Internet', description: 'أخبار الإنترنت والويب' },
    { id: 'gaming', nameAr: 'الألعاب', nameEn: 'Gaming', description: 'أخبار الألعاب الإلكترونية' },
    { id: 'startups', nameAr: 'الشركات الناشئة', nameEn: 'Startups', description: 'أخبار الشركات الناشئة التقنية' },
    { id: 'cybersecurity', nameAr: 'الأمن السيبراني', nameEn: 'Cybersecurity', description: 'أخبار الأمن السيبراني' },
    { id: 'blockchain', nameAr: 'البلوك تشين', nameEn: 'Blockchain', description: 'أخبار البلوك تشين والعملات الرقمية' },
    { id: 'reviews', nameAr: 'المراجعات', nameEn: 'Reviews', description: 'مراجعات المنتجات التقنية' }
  ],
  // Business (4)
  4: [
    { id: 'markets', nameAr: 'الأسواق', nameEn: 'Markets', description: 'أخبار الأسواق المالية' },
    { id: 'economy', nameAr: 'الاقتصاد', nameEn: 'Economy', description: 'أخبار اقتصادية عامة' },
    { id: 'business-startups', nameAr: 'الشركات الناشئة', nameEn: 'Business Startups', description: 'أخبار الشركات الناشئة' },
    { id: 'energy', nameAr: 'الطاقة', nameEn: 'Energy', description: 'أخبار قطاع الطاقة' },
    { id: 'banking', nameAr: 'المصرفية', nameEn: 'Banking', description: 'أخبار القطاع المصرفي' },
    { id: 'real-estate', nameAr: 'العقارات', nameEn: 'Real Estate', description: 'أخبار سوق العقارات' },
    { id: 'trade', nameAr: 'التجارة', nameEn: 'Trade', description: 'أخبار التجارة والاستيراد والتصدير' },
    { id: 'investment', nameAr: 'الاستثمار', nameEn: 'Investment', description: 'أخبار الاستثمار وصناديق الاستثمار' }
  ],
  // Health (5)
  5: [
    { id: 'medical-news', nameAr: 'الأخبار الطبية', nameEn: 'Medical News', description: 'آخر الأخبار الطبية والصحية' },
    { id: 'nutrition', nameAr: 'التغذية', nameEn: 'Nutrition', description: 'أخبار التغذية والحمية' },
    { id: 'fitness', nameAr: 'اللياقة البدنية', nameEn: 'Fitness', description: 'أخبار اللياقة البدنية والرياضة' },
    { id: 'mental-health', nameAr: 'الصحة النفسية', nameEn: 'Mental Health', description: 'أخبار الصحة النفسية' },
    { id: 'pharmacy', nameAr: 'الصيدلة', nameEn: 'Pharmacy', description: 'أخبار الأدوية والصيدلة' },
    { id: 'research', nameAr: 'البحوث الطبية', nameEn: 'Medical Research', description: 'أحدث البحوث الطبية' },
    { id: 'diseases', nameAr: 'الأمراض', nameEn: 'Diseases', description: 'أخبار الأمراض والأوبئة' },
    { id: 'healthcare', nameAr: 'الرعاية الصحية', nameEn: 'Healthcare', description: 'أخبار أنظمة الرعاية الصحية' }
  ],
  // Entertainment (6)
  6: [
    { id: 'cinema', nameAr: 'السينما', nameEn: 'Cinema', description: 'أخبار السينما والأفلام' },
    { id: 'music', nameAr: 'الموسيقى', nameEn: 'Music', description: 'أخبار الموسيقى والفنانين' },
    { id: 'celebrities', nameAr: 'المشاهير', nameEn: 'Celebrities', description: 'أخبار المشاهير والفنانين' },
    { id: 'tv', nameAr: 'التلفزيون', nameEn: 'Television', description: 'أخبار التلفزيون والمسلسلات' },
    { id: 'theater', nameAr: 'المسرح', nameEn: 'Theater', description: 'أخبار المسرح والعروض المسرحية' },
    { id: 'festivals', nameAr: 'المهرجانات', nameEn: 'Festivals', description: 'أخبار المهرجانات الفنية' },
    { id: 'events', nameAr: 'الفعاليات', nameEn: 'Events', description: 'أخبار الفعاليات الترفيهية' },
    { id: 'fashion', nameAr: 'الموضة', nameEn: 'Fashion', description: 'أخبار الموضة والأزياء' }
  ],
  // Religion (7)
  7: [
    { id: 'islamic', nameAr: 'الإسلام', nameEn: 'Islam', description: 'أخبار إسلامية' },
    { id: 'christian', nameAr: 'المسيحية', nameEn: 'Christianity', description: 'أخبار مسيحية' },
    { id: 'interfaith', nameAr: 'الحوار بين الأديان', nameEn: 'Interfaith Dialogue', description: 'أخبار الحوار بين الأديان' },
    { id: 'religious-events', nameAr: 'المناسبات الدينية', nameEn: 'Religious Events', description: 'أخبار المناسبات والأعياد الدينية' },
    { id: 'pilgrimage', nameAr: 'الحج والعمرة', nameEn: 'Pilgrimage', description: 'أخبار الحج والعمرة والزيارات المقدسة' },
    { id: 'religious-education', nameAr: 'التعليم الديني', nameEn: 'Religious Education', description: 'أخبار التعليم الديني' },
    { id: 'fatwa', nameAr: 'الفتاوى', nameEn: 'Religious Rulings', description: 'الفتاوى والأحكام الدينية' },
    { id: 'charity', nameAr: 'الأعمال الخيرية', nameEn: 'Charity Work', description: 'أخبار الأعمال الخيرية الدينية' }
  ],
  // Science (8)
  8: [
    { id: 'space', nameAr: 'أخبار الفضاء', nameEn: 'Space News', description: 'أخبار الفضاء والاستكشاف' },
    { id: 'environment', nameAr: 'البيئة', nameEn: 'Environment', description: 'أخبار البيئة والتغير المناخي' },
    { id: 'physics', nameAr: 'الفيزياء', nameEn: 'Physics', description: 'أخبار الفيزياء والاكتشافات' },
    { id: 'biology', nameAr: 'الأحياء', nameEn: 'Biology', description: 'أخبار علم الأحياء' },
    { id: 'chemistry', nameAr: 'الكيمياء', nameEn: 'Chemistry', description: 'أخبار الكيمياء والابتكارات' },
    { id: 'archaeology', nameAr: 'الآثار', nameEn: 'Archaeology', description: 'أخبار الاكتشافات الأثرية' },
    { id: 'climate', nameAr: 'المناخ', nameEn: 'Climate', description: 'أخبار المناخ والطقس' },
    { id: 'innovations', nameAr: 'الابتكارات', nameEn: 'Innovations', description: 'أحدث الابتكارات العلمية' }
  ],
  // Culture (9)
  9: [
    { id: 'arts', nameAr: 'الفنون', nameEn: 'Arts', description: 'أخبار الفنون والإبداع' },
    { id: 'literature', nameAr: 'الأدب', nameEn: 'Literature', description: 'أخبار الأدب والكتابة' },
    { id: 'heritage', nameAr: 'التراث', nameEn: 'Heritage', description: 'أخبار التراث والثقافة الشعبية' },
    { id: 'museums', nameAr: 'المتاحف', nameEn: 'Museums', description: 'أخبار المتاحف والمعارض' },
    { id: 'philosophy', nameAr: 'الفلسفة', nameEn: 'Philosophy', description: 'أخبار الفلسفة والفكر' },
    { id: 'education', nameAr: 'التعليم', nameEn: 'Education', description: 'أخبار التعليم والجامعات' },
    { id: 'cultural-events', nameAr: 'الفعاليات الثقافية', nameEn: 'Cultural Events', description: 'أخبار الفعاليات الثقافية' },
    { id: 'books', nameAr: 'الكتب', nameEn: 'Books', description: 'أخبار الكتب والمؤلفين' }
  ]
};

// Define subcategories for country pages - 8 subcategories each
const countrySubcategories: FrontendSubcategory[] = [
  { id: 'politics', nameAr: 'السياسة', nameEn: 'Politics', description: 'أخبار سياسية محلية' },
  { id: 'economy', nameAr: 'الاقتصاد', nameEn: 'Economy', description: 'أخبار اقتصادية محلية' },
  { id: 'society', nameAr: 'المجتمع', nameEn: 'Society', description: 'أخبار اجتماعية' },
  { id: 'sports', nameAr: 'الرياضة', nameEn: 'Sports', description: 'أخبار رياضية محلية' },
  { id: 'culture', nameAr: 'الثقافة', nameEn: 'Culture', description: 'أخبار ثقافية محلية' },
  { id: 'health', nameAr: 'الصحة', nameEn: 'Health', description: 'أخبار صحية محلية' },
  { id: 'education', nameAr: 'التعليم', nameEn: 'Education', description: 'أخبار التعليم المحلي' },
  { id: 'technology', nameAr: 'التكنولوجيا', nameEn: 'Technology', description: 'أخبار تقنية محلية' }
];

export default function NewsSettingsPage() {
  const [selectedPageType, setSelectedPageType] = useState("categories");
  const [selectedPageId, setSelectedPageId] = useState<number | null>(null);
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<string | null>(null);
  const [editingFeed, setEditingFeed] = useState<RssFeed | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [subcategoryOrder, setSubcategoryOrder] = useState<Record<string, FrontendSubcategory[]>>({});
  const [draggedSubcategory, setDraggedSubcategory] = useState<string | null>(null);
  
  const { toast } = useToast();
  const [newFeedData, setNewFeedData] = useState({
    name: "",
    url: "",
    categoryId: null as number | null,
    subcategoryId: null as string | null,
    countryId: null as number | null,
    keywords: [] as string[],
    isActive: true,
    language: "ar" as 'ar' | 'en'
  });
  
  const queryClient = useQueryClient();

  // Fetch real data from APIs
  const { data: categories = [], isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  const { data: countries = [], isLoading: countriesLoading } = useQuery<Country[]>({
    queryKey: ['/api/countries'],
  });

  // No need to fetch subcategories from database since we use frontend-defined ones

  const { data: allFeeds = [], isLoading: feedsLoading } = useQuery<RssFeed[]>({
    queryKey: ['/api/rss-feeds'],
  });

  // Create mapping between frontend subcategory IDs and database IDs
  const subcategoryMapping = {
    'levant': '951',
    'gcc': '952', 
    'north-africa': '953',
    'arabia': '954'
  };

  // Filter feeds based on selected page and subcategory
  const currentFeeds = selectedPageId ? allFeeds.filter(feed => {
    if (selectedPageType === "categories") {
      if (selectedSubcategoryId) {
        // Map frontend subcategory ID to database ID for comparison
        const dbSubcategoryId = subcategoryMapping[selectedSubcategoryId as keyof typeof subcategoryMapping];
        return feed.subcategoryId === dbSubcategoryId;
      } else {
        return feed.categoryId === selectedPageId && !feed.countryId && !feed.subcategoryId;
      }
    } else {
      return feed.countryId === selectedPageId;
    }
  }) : [];

  // Get subcategories for selected page
  const getCurrentSubcategories = (): FrontendSubcategory[] => {
    if (selectedPageType === "categories" && selectedPageId) {
      return categorySubcategories[selectedPageId] || [];
    } else if (selectedPageType === "countries" && selectedPageId) {
      return countrySubcategories;
    }
    return [];
  };

  const currentSubcategories = getCurrentSubcategories();

  // Initialize subcategory order if not set
  const pageKey = `${selectedPageType}-${selectedPageId}`;
  const orderedSubcategories = subcategoryOrder[pageKey] || currentSubcategories;

  // Mutations for CRUD operations
  const addFeedMutation = useMutation({
    mutationFn: async (feedData: any) => {
      const response = await fetch("/api/rss-feeds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(feedData)
      });
      if (!response.ok) throw new Error('Failed to add feed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rss-feeds'] });
      setShowAddModal(false);
      resetNewFeedData();
    }
  });

  const updateFeedMutation = useMutation({
    mutationFn: async ({ id, ...feedData }: any) => {
      const response = await fetch(`/api/rss-feeds/${id}`, {
        method: "PATCH", 
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(feedData)
      });
      if (!response.ok) throw new Error('Failed to update feed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rss-feeds'] });
      setEditingFeed(null);
    }
  });

  const deleteFeedMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/rss-feeds/${id}`, {
        method: "DELETE"
      });
      if (!response.ok) throw new Error('Failed to delete feed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rss-feeds'] });
    }
  });

  const saveChangesMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/feeds/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!response.ok) throw new Error('Failed to update feeds');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rss-feeds'] });
      queryClient.invalidateQueries({ queryKey: ['/api/news'] });
      toast({
        title: "تم حفظ التغييرات",
        description: "تم تحديث مصادر الأخبار بنجاح",
        variant: "default",
      });
    },
    onError: (error: any) => {
      toast({
        title: "خطأ في الحفظ",
        description: error.message || "حدث خطأ أثناء تحديث المصادر",
        variant: "destructive",
      });
    }
  });

  const resetNewFeedData = () => {
    setNewFeedData({
      name: "",
      url: "",
      categoryId: null,
      subcategoryId: null,
      countryId: null,
      keywords: [],
      isActive: true,
      language: "ar" as 'ar' | 'en'
    });
  };

  const handleAddFeed = () => {
    if (!selectedPageId || !newFeedData.name || !newFeedData.url) return;
    
    // Map frontend subcategory ID to database ID when saving
    const dbSubcategoryId = selectedSubcategoryId 
      ? subcategoryMapping[selectedSubcategoryId as keyof typeof subcategoryMapping]
      : null;
    
    const feedData = {
      ...newFeedData,
      [selectedPageType === "categories" ? "categoryId" : "countryId"]: selectedPageId,
      ...(dbSubcategoryId && { subcategoryId: dbSubcategoryId })
    };
    
    addFeedMutation.mutate(feedData);
  };

  const handleUpdateFeed = (feed: RssFeed) => {
    updateFeedMutation.mutate(feed);
  };

  const handleDeleteFeed = (id: number) => {
    if (confirm('هل أنت متأكد من حذف هذا المصدر؟')) {
      deleteFeedMutation.mutate(id);
    }
  };

  const handlePreviewChanges = () => {
    if (!selectedPageId) return;
    
    const pageRoute = selectedPageType === "categories" 
      ? `/${currentPageData?.name?.toLowerCase()}`
      : `/country/${currentPageData?.name?.toLowerCase()}`;
    
    window.open(pageRoute, '_blank');
  };

  const handleSaveChanges = () => {
    if (!selectedPageId) return;
    saveChangesMutation.mutate();
  };

  // Subcategory reordering functions
  const handleDragStart = (subcategoryId: string) => {
    setDraggedSubcategory(subcategoryId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetSubcategoryId: string) => {
    e.preventDefault();
    if (!draggedSubcategory || draggedSubcategory === targetSubcategoryId) return;

    const currentOrder = [...orderedSubcategories];
    const draggedIndex = currentOrder.findIndex(sub => sub.id === draggedSubcategory);
    const targetIndex = currentOrder.findIndex(sub => sub.id === targetSubcategoryId);

    if (draggedIndex !== -1 && targetIndex !== -1) {
      const [draggedItem] = currentOrder.splice(draggedIndex, 1);
      currentOrder.splice(targetIndex, 0, draggedItem);

      setSubcategoryOrder({
        ...subcategoryOrder,
        [pageKey]: currentOrder
      });
    }

    setDraggedSubcategory(null);
  };

  const moveSubcategoryUp = (subcategoryId: string) => {
    const currentOrder = [...orderedSubcategories];
    const index = currentOrder.findIndex(sub => sub.id === subcategoryId);
    
    if (index > 0) {
      [currentOrder[index], currentOrder[index - 1]] = [currentOrder[index - 1], currentOrder[index]];
      setSubcategoryOrder({
        ...subcategoryOrder,
        [pageKey]: currentOrder
      });
    }
  };

  const moveSubcategoryDown = (subcategoryId: string) => {
    const currentOrder = [...orderedSubcategories];
    const index = currentOrder.findIndex(sub => sub.id === subcategoryId);
    
    if (index < currentOrder.length - 1) {
      [currentOrder[index], currentOrder[index + 1]] = [currentOrder[index + 1], currentOrder[index]];
      setSubcategoryOrder({
        ...subcategoryOrder,
        [pageKey]: currentOrder
      });
    }
  };

  if (categoriesLoading || countriesLoading || feedsLoading) {
    return <LoadingSpinner />;
  }

  // Get current page data  
  const currentPageData = selectedPageType === "categories" 
    ? categories.find(c => c.id === selectedPageId)
    : countries.find(c => c.id === selectedPageId);

  // Get current subcategory data
  const currentSubcategoryData = selectedSubcategoryId 
    ? currentSubcategories.find((s: FrontendSubcategory) => s.id === selectedSubcategoryId)
    : null;

  return (
    <AdminDashboard>
      <div className="space-y-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">إعدادات الأخبار</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                إدارة مصادر الأخبار لكل صفحة ({categories.length} تصنيف + {countries.length} دولة)
              </p>
            </div>
            
            <div className="flex space-x-3 rtl:space-x-reverse">
              <button
                onClick={handlePreviewChanges}
                className="flex items-center px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors"
                disabled={!selectedPageId}
              >
                <Eye className="w-4 h-4 ml-2" />
                معاينة التغييرات
              </button>
              <button
                onClick={handleSaveChanges}
                className="flex items-center px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors"
                disabled={!selectedPageId || saveChangesMutation.isPending}
              >
                <Save className="w-4 h-4 ml-2" />
                {saveChangesMutation.isPending ? 'جاري الحفظ...' : 'حفظ التغييرات'}
              </button>
            </div>
          </div>

          {/* Page Type Selector */}
          <div className="mb-6">
            <div className="flex space-x-4 rtl:space-x-reverse">
              <button
                onClick={() => {
                  setSelectedPageType("categories");
                  setSelectedPageId(null);
                }}
                className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${
                  selectedPageType === "categories"
                    ? "bg-blue-500 text-white"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                }`}
              >
                <Globe className="w-5 h-5 ml-2" />
                صفحات التصنيفات ({categories.length})
              </button>
              <button
                onClick={() => {
                  setSelectedPageType("countries");
                  setSelectedPageId(null);
                }}
                className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${
                  selectedPageType === "countries"
                    ? "bg-blue-500 text-white"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                }`}
              >
                <Flag className="w-5 h-5 ml-2" />
                صفحات الدول ({countries.length})
              </button>
            </div>
          </div>

          {/* Page Selector */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              اختر {selectedPageType === "categories" ? "التصنيف" : "الدولة"}:
            </label>
            <select
              value={selectedPageId || ""}
              onChange={(e) => {
                setSelectedPageId(e.target.value ? parseInt(e.target.value) : null);
                setSelectedSubcategoryId(null); // Reset subcategory when changing category
              }}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">-- اختر {selectedPageType === "categories" ? "التصنيف" : "الدولة"} --</option>
              {selectedPageType === "categories" 
                ? categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.nameAr}</option>
                  ))
                : countries.map(country => (
                    <option key={country.id} value={country.id}>{country.nameAr}</option>
                  ))
              }
            </select>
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
              <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">
                إعداد مصادر أخبار: {currentPageData.nameAr}
                {currentSubcategoryData && (
                  <span className="text-sm font-normal"> → {currentSubcategoryData.nameAr}</span>
                )}
              </h3>
              <p className="text-blue-800 dark:text-blue-400 text-sm">
                المصادر الحالية: {currentFeeds.length} | المصادر النشطة: {currentFeeds.filter(f => f.isActive).length}
                {currentSubcategoryData && (
                  <span className="block mt-1">مصادر التصنيف الفرعي: {currentSubcategoryData.nameAr}</span>
                )}
              </p>
              
              <button
                onClick={() => setShowAddModal(true)}
                className="mt-3 flex items-center px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
              >
                <Plus className="w-4 h-4 ml-2" />
                إضافة مصدر جديد
              </button>
            </div>
          )}

          {/* RSS Feeds List */}
          {selectedPageId && (
            <div className="space-y-4">
              {currentFeeds.length === 0 ? (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  لا توجد مصادر أخبار لهذه الصفحة
                </div>
              ) : (
                currentFeeds.map(feed => (
                  <div
                    key={feed.id}
                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600"
                  >
                    <div className="flex-1">
                      {editingFeed?.id === feed.id ? (
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={editingFeed.name}
                            onChange={(e) => setEditingFeed({...editingFeed, name: e.target.value})}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                            placeholder="اسم المصدر"
                          />
                          <input
                            type="url"
                            value={editingFeed.url}
                            onChange={(e) => setEditingFeed({...editingFeed, url: e.target.value})}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                            placeholder="رابط RSS"
                          />
                          <input
                            type="text"
                            value={(editingFeed.keywords || []).join(', ')}
                            onChange={(e) => setEditingFeed({...editingFeed, keywords: e.target.value.split(',').map(k => k.trim()).filter(k => k)})}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                            placeholder="كلمات مفتاحية للفلترة (شام، لبنان، سوريا)"
                          />
                          <div className="flex items-center space-x-4 rtl:space-x-reverse">
                            <label className="flex items-center">
                              <input
                                type="checkbox"
                                checked={editingFeed.isActive}
                                onChange={(e) => setEditingFeed({...editingFeed, isActive: e.target.checked})}
                                className="ml-2"
                              />
                              نشط
                            </label>
                            <select
                              value={editingFeed.language}
                              onChange={(e) => setEditingFeed({...editingFeed, language: e.target.value as 'ar' | 'en'})}
                              className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
                            >
                              <option value="ar">عربي</option>
                              <option value="en">English</option>
                            </select>
                          </div>
                          <div className="flex space-x-2 rtl:space-x-reverse">
                            <button
                              onClick={() => handleUpdateFeed(editingFeed)}
                              className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600"
                              disabled={updateFeedMutation.isPending}
                            >
                              حفظ
                            </button>
                            <button
                              onClick={() => setEditingFeed(null)}
                              className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600"
                            >
                              إلغاء
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <h4 className="font-semibold text-gray-900 dark:text-white">{feed.name}</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{feed.url}</p>
                          <div className="flex items-center mt-2 space-x-4 rtl:space-x-reverse">
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              feed.isActive 
                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                            }`}>
                              {feed.isActive ? 'نشط' : 'غير نشط'}
                            </span>
                            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-600 text-gray-800 dark:text-gray-300 rounded text-xs">
                              {feed.language === 'ar' ? 'عربي' : 'English'}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2 rtl:space-x-reverse">
                      <button
                        onClick={() => setEditingFeed(feed)}
                        className="p-2 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900 rounded"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteFeed(feed.id)}
                        className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900 rounded"
                        disabled={deleteFeedMutation.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Subcategory Management Section */}
          {selectedPageId && currentSubcategories.length > 0 && (
            <div className="mt-8 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  إدارة التصنيفات الفرعية - {currentPageData?.nameAr}
                </h3>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {orderedSubcategories.length} تصنيف فرعي
                </span>
              </div>

              <div className="space-y-3">
                {orderedSubcategories.map((subcategory, index) => {
                  const subcategoryFeeds = allFeeds.filter(feed => {
                    if (selectedPageType === "categories") {
                      const dbSubcategoryId = subcategoryMapping[subcategory.id as keyof typeof subcategoryMapping];
                      return feed.categoryId === selectedPageId && feed.subcategoryId === dbSubcategoryId;
                    } else {
                      return feed.countryId === selectedPageId && feed.subcategoryId === subcategory.id;
                    }
                  });

                  return (
                    <div
                      key={subcategory.id}
                      draggable
                      onDragStart={() => handleDragStart(subcategory.id)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, subcategory.id)}
                      className={`
                        p-4 border border-gray-200 dark:border-gray-600 rounded-lg
                        ${draggedSubcategory === subcategory.id ? 'opacity-50' : ''}
                        ${selectedSubcategoryId === subcategory.id ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-300 dark:border-blue-600' : 'bg-gray-50 dark:bg-gray-700'}
                        hover:bg-gray-100 dark:hover:bg-gray-600 cursor-move transition-colors
                      `}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 space-x-reverse">
                            <div className="flex items-center space-x-2 space-x-reverse text-gray-400">
                              <GripVertical className="w-4 h-4" />
                              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                #{index + 1}
                              </span>
                            </div>
                            <div>
                              <h4 className="font-medium text-gray-900 dark:text-white">
                                {subcategory.nameAr}
                              </h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {subcategory.description}
                              </p>
                            </div>
                          </div>
                          
                          <div className="mt-2 flex items-center space-x-4 space-x-reverse text-sm text-gray-500 dark:text-gray-400">
                            <span>المصادر: {subcategoryFeeds.length}</span>
                            <span>النشطة: {subcategoryFeeds.filter(f => f.isActive).length}</span>
                            <span className="px-2 py-1 bg-gray-200 dark:bg-gray-600 rounded text-xs">
                              {subcategory.nameEn}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2 space-x-reverse">
                          {/* Select subcategory for editing */}
                          <button
                            onClick={() => setSelectedSubcategoryId(
                              selectedSubcategoryId === subcategory.id ? null : subcategory.id
                            )}
                            className={`
                              px-3 py-1 text-xs rounded-full border transition-colors
                              ${selectedSubcategoryId === subcategory.id 
                                ? 'bg-blue-500 text-white border-blue-500' 
                                : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-blue-50 dark:hover:bg-blue-900/20'
                              }
                            `}
                          >
                            {selectedSubcategoryId === subcategory.id ? 'مُحدد' : 'تحديد'}
                          </button>

                          {/* Reorder buttons */}
                          <div className="flex items-center space-x-1 space-x-reverse">
                            <button
                              onClick={() => moveSubcategoryUp(subcategory.id)}
                              disabled={index === 0}
                              className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 disabled:opacity-30 disabled:cursor-not-allowed"
                              title="نقل للأعلى"
                            >
                              <ChevronUp className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => moveSubcategoryDown(subcategory.id)}
                              disabled={index === orderedSubcategories.length - 1}
                              className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 disabled:opacity-30 disabled:cursor-not-allowed"
                              title="نقل للأسفل"
                            >
                              <ChevronDown className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Show feeds for selected subcategory */}
                      {selectedSubcategoryId === subcategory.id && subcategoryFeeds.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
                          <h5 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                            مصادر RSS للتصنيف الفرعي:
                          </h5>
                          <div className="space-y-2">
                            {subcategoryFeeds.map(feed => (
                              <div
                                key={feed.id}
                                className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-600"
                              >
                                <div className="flex-1">
                                  <div className="flex items-center space-x-3 space-x-reverse">
                                    <span className={`
                                      w-2 h-2 rounded-full
                                      ${feed.isActive ? 'bg-green-500' : 'bg-red-500'}
                                    `}></span>
                                    <span className="font-medium text-gray-900 dark:text-white">
                                      {feed.name}
                                    </span>
                                    <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded">
                                      {feed.language === 'ar' ? 'عربي' : 'English'}
                                    </span>
                                  </div>
                                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    {feed.url}
                                  </p>
                                </div>
                                <div className="flex items-center space-x-2 space-x-reverse">
                                  <button
                                    onClick={() => setEditingFeed(feed)}
                                    className="p-1 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900 rounded"
                                  >
                                    <Edit className="w-3 h-3" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteFeed(feed.id)}
                                    className="p-1 text-red-600 hover:bg-red-100 dark:hover:bg-red-900 rounded"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {orderedSubcategories.length > 0 && (
                <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                  <div className="flex items-start space-x-3 space-x-reverse">
                    <Info className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-medium text-yellow-800 dark:text-yellow-300">
                        إرشادات إدارة التصنيفات الفرعية:
                      </h4>
                      <ul className="text-xs text-yellow-700 dark:text-yellow-400 mt-2 space-y-1">
                        <li>• اسحب التصنيفات لإعادة ترتيبها أو استخدم أزرار الأسهم</li>
                        <li>• اختر تصنيف فرعي لإدارة مصادر RSS الخاصة به</li>
                        <li>• كل تصنيف فرعي يمكن أن يحتوي على مصادر RSS منفصلة</li>
                        <li>• التصنيفات الفرعية تظهر بنفس الترتيب في الموقع</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add Feed Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">إضافة مصدر جديد</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              {/* Show current selection */}
              {selectedPageId && (
                <div className="bg-blue-50 dark:bg-blue-900 p-3 rounded-lg">
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    إضافة إلى: {currentPageData?.nameAr}
                    {selectedSubcategoryId && currentSubcategoryData && (
                      <span> → {currentSubcategoryData.nameAr}</span>
                    )}
                  </p>
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  اسم المصدر
                </label>
                <input
                  type="text"
                  value={newFeedData.name}
                  onChange={(e) => setNewFeedData({...newFeedData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="مثال: الجزيرة نت"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  رابط RSS
                </label>
                <input
                  type="url"
                  value={newFeedData.url}
                  onChange={(e) => setNewFeedData({...newFeedData, url: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="https://example.com/rss"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  كلمات مفتاحية للفلترة (اختيارية)
                </label>
                <input
                  type="text"
                  value={newFeedData.keywords.join(', ')}
                  onChange={(e) => setNewFeedData({...newFeedData, keywords: e.target.value.split(',').map(k => k.trim()).filter(k => k)})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="شام، لبنان، سوريا، أردن (فاصلة بين كل كلمة)"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  استخدم هذه الكلمات لفلترة الأخبار وعرض المقالات المطابقة فقط
                </p>
              </div>
              
              <div className="flex items-center justify-between">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={newFeedData.isActive}
                    onChange={(e) => setNewFeedData({...newFeedData, isActive: e.target.checked})}
                    className="ml-2"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">نشط</span>
                </label>
                
                <select
                  value={newFeedData.language}
                  onChange={(e) => setNewFeedData({...newFeedData, language: e.target.value as 'ar' | 'en'})}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700"
                >
                  <option value="ar">عربي</option>
                  <option value="en">English</option>
                </select>
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 rtl:space-x-reverse mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-gray-600 rounded hover:bg-gray-300 dark:hover:bg-gray-500"
              >
                إلغاء
              </button>
              <button
                onClick={handleAddFeed}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                disabled={addFeedMutation.isPending || !newFeedData.name || !newFeedData.url}
              >
                {addFeedMutation.isPending ? 'جاري الحفظ...' : 'إضافة'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminDashboard>
  );
}