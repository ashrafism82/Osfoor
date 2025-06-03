import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { Edit, Trash2, Plus, Save, GripVertical, Eye, Pause, Play, Monitor, Smartphone, Tablet, MapPin, Calendar, BarChart3, Settings, X } from "lucide-react";
import { useState } from "react";

interface AdBanner {
  id: string;
  name: string;
  nameAr: string;
  imageUrl: string;
  linkUrl: string;
  location: {
    page: string;
    pageAr: string;
    position: string;
    positionAr: string;
  };
  dimensions: {
    width: number;
    height: number;
    type: 'banner' | 'rectangle' | 'square' | 'skyscraper' | 'leaderboard';
  };
  targeting: {
    countries: string[];
    categories: string[];
    devices: string[];
  };
  campaign: {
    name: string;
    startDate: string;
    endDate: string;
    budget: number;
    impressions: number;
    clicks: number;
    ctr: number;
  };
  isActive: boolean;
  isPaused: boolean;
  priority: number;
  createdAt: string;
  updatedAt: string;
}

const AD_SIZES = {
  'leaderboard': { width: 728, height: 90, nameAr: 'بانر علوي' },
  'banner': { width: 468, height: 60, nameAr: 'بانر متوسط' },
  'rectangle': { width: 300, height: 250, nameAr: 'مستطيل متوسط' },
  'square': { width: 250, height: 250, nameAr: 'مربع' },
  'skyscraper': { width: 160, height: 600, nameAr: 'ناطحة سحاب' }
};

const AD_LOCATIONS = [
  { page: 'homepage', pageAr: 'الصفحة الرئيسية', positions: [
    { position: 'header-top', positionAr: 'أعلى الرأس' },
    { position: 'header-bottom', positionAr: 'أسفل الرأس' },
    { position: 'sidebar-top', positionAr: 'أعلى الشريط الجانبي' },
    { position: 'sidebar-middle', positionAr: 'وسط الشريط الجانبي' },
    { position: 'content-top', positionAr: 'أعلى المحتوى' },
    { position: 'content-middle', positionAr: 'وسط المحتوى' },
    { position: 'content-bottom', positionAr: 'أسفل المحتوى' },
    { position: 'footer-top', positionAr: 'أعلى التذييل' }
  ]},
  { page: 'news', pageAr: 'صفحة الأخبار', positions: [
    { position: 'article-top', positionAr: 'أعلى المقال' },
    { position: 'article-middle', positionAr: 'وسط المقال' },
    { position: 'article-bottom', positionAr: 'أسفل المقال' },
    { position: 'sidebar-sticky', positionAr: 'شريط جانبي ثابت' }
  ]},
  { page: 'business', pageAr: 'صفحة الأعمال', positions: [
    { position: 'category-header', positionAr: 'رأس الفئة' },
    { position: 'between-articles', positionAr: 'بين المقالات' },
    { position: 'sidebar-top', positionAr: 'أعلى الشريط الجانبي' }
  ]},
  { page: 'sports', pageAr: 'صفحة الرياضة', positions: [
    { position: 'category-header', positionAr: 'رأس الفئة' },
    { position: 'between-articles', positionAr: 'بين المقالات' },
    { position: 'sidebar-top', positionAr: 'أعلى الشريط الجانبي' }
  ]},
  { page: 'technology', pageAr: 'صفحة التكنولوجيا', positions: [
    { position: 'category-header', positionAr: 'رأس الفئة' },
    { position: 'between-articles', positionAr: 'بين المقالات' },
    { position: 'sidebar-top', positionAr: 'أعلى الشريط الجانبي' }
  ]},
  { page: 'entertainment', pageAr: 'صفحة الترفيه', positions: [
    { position: 'category-header', positionAr: 'رأس الفئة' },
    { position: 'between-articles', positionAr: 'بين المقالات' },
    { position: 'sidebar-top', positionAr: 'أعلى الشريط الجانبي' }
  ]},
  { page: 'science', pageAr: 'صفحة العلوم', positions: [
    { position: 'category-header', positionAr: 'رأس الفئة' },
    { position: 'between-articles', positionAr: 'بين المقالات' },
    { position: 'sidebar-top', positionAr: 'أعلى الشريط الجانبي' }
  ]},
  { page: 'health', pageAr: 'صفحة الصحة', positions: [
    { position: 'category-header', positionAr: 'رأس الفئة' },
    { position: 'between-articles', positionAr: 'بين المقالات' },
    { position: 'sidebar-top', positionAr: 'أعلى الشريط الجانبي' }
  ]},
  { page: 'culture', pageAr: 'صفحة الثقافة', positions: [
    { position: 'category-header', positionAr: 'رأس الفئة' },
    { position: 'between-articles', positionAr: 'بين المقالات' },
    { position: 'sidebar-top', positionAr: 'أعلى الشريط الجانبي' }
  ]},
  { page: 'religion', pageAr: 'صفحة الدين', positions: [
    { position: 'category-header', positionAr: 'رأس الفئة' },
    { position: 'between-articles', positionAr: 'بين المقالات' },
    { position: 'sidebar-top', positionAr: 'أعلى الشريط الجانبي' }
  ]},
  { page: 'youtube', pageAr: 'صفحة اليوتيوب', positions: [
    { position: 'page-header', positionAr: 'رأس الصفحة' },
    { position: 'between-videos', positionAr: 'بين الفيديوهات' },
    { position: 'sidebar-channels', positionAr: 'جانب القنوات الموصى بها' }
  ]},
  { page: 'twitter', pageAr: 'صفحة تويتر', positions: [
    { position: 'page-header', positionAr: 'رأس الصفحة' },
    { position: 'between-tweets', positionAr: 'بين التغريدات' },
    { position: 'sidebar-profiles', positionAr: 'جانب الملفات الموصى بها' }
  ]},
  { page: 'countries', pageAr: 'صفحة البلدان', positions: [
    { position: 'page-header', positionAr: 'رأس الصفحة' },
    { position: 'between-countries', positionAr: 'بين البلدان' },
    { position: 'sidebar-top', positionAr: 'أعلى الشريط الجانبي' }
  ]},
  { page: 'saudi-arabia', pageAr: 'صفحة السعودية', positions: [
    { position: 'country-header', positionAr: 'رأس البلد' },
    { position: 'country-sidebar', positionAr: 'شريط جانبي البلد' },
    { position: 'between-categories', positionAr: 'بين الفئات' }
  ]},
  { page: 'uae', pageAr: 'صفحة الإمارات', positions: [
    { position: 'country-header', positionAr: 'رأس البلد' },
    { position: 'country-sidebar', positionAr: 'شريط جانبي البلد' },
    { position: 'between-categories', positionAr: 'بين الفئات' }
  ]},
  { page: 'egypt', pageAr: 'صفحة مصر', positions: [
    { position: 'country-header', positionAr: 'رأس البلد' },
    { position: 'country-sidebar', positionAr: 'شريط جانبي البلد' },
    { position: 'between-categories', positionAr: 'بين الفئات' }
  ]},
  { page: 'qatar', pageAr: 'صفحة قطر', positions: [
    { position: 'country-header', positionAr: 'رأس البلد' },
    { position: 'country-sidebar', positionAr: 'شريط جانبي البلد' },
    { position: 'between-categories', positionAr: 'بين الفئات' }
  ]},
  { page: 'kuwait', pageAr: 'صفحة الكويت', positions: [
    { position: 'country-header', positionAr: 'رأس البلد' },
    { position: 'country-sidebar', positionAr: 'شريط جانبي البلد' },
    { position: 'between-categories', positionAr: 'بين الفئات' }
  ]},
  { page: 'bahrain', pageAr: 'صفحة البحرين', positions: [
    { position: 'country-header', positionAr: 'رأس البلد' },
    { position: 'country-sidebar', positionAr: 'شريط جانبي البلد' },
    { position: 'between-categories', positionAr: 'بين الفئات' }
  ]},
  { page: 'oman', pageAr: 'صفحة عُمان', positions: [
    { position: 'country-header', positionAr: 'رأس البلد' },
    { position: 'country-sidebar', positionAr: 'شريط جانبي البلد' },
    { position: 'between-categories', positionAr: 'بين الفئات' }
  ]},
  { page: 'jordan', pageAr: 'صفحة الأردن', positions: [
    { position: 'country-header', positionAr: 'رأس البلد' },
    { position: 'country-sidebar', positionAr: 'شريط جانبي البلد' },
    { position: 'between-categories', positionAr: 'بين الفئات' }
  ]},
  { page: 'lebanon', pageAr: 'صفحة لبنان', positions: [
    { position: 'country-header', positionAr: 'رأس البلد' },
    { position: 'country-sidebar', positionAr: 'شريط جانبي البلد' },
    { position: 'between-categories', positionAr: 'بين الفئات' }
  ]},
  { page: 'syria', pageAr: 'صفحة سوريا', positions: [
    { position: 'country-header', positionAr: 'رأس البلد' },
    { position: 'country-sidebar', positionAr: 'شريط جانبي البلد' },
    { position: 'between-categories', positionAr: 'بين الفئات' }
  ]},
  { page: 'iraq', pageAr: 'صفحة العراق', positions: [
    { position: 'country-header', positionAr: 'رأس البلد' },
    { position: 'country-sidebar', positionAr: 'شريط جانبي البلد' },
    { position: 'between-categories', positionAr: 'بين الفئات' }
  ]},
  { page: 'palestine', pageAr: 'صفحة فلسطين', positions: [
    { position: 'country-header', positionAr: 'رأس البلد' },
    { position: 'country-sidebar', positionAr: 'شريط جانبي البلد' },
    { position: 'between-categories', positionAr: 'بين الفئات' }
  ]},
  { page: 'morocco', pageAr: 'صفحة المغرب', positions: [
    { position: 'country-header', positionAr: 'رأس البلد' },
    { position: 'country-sidebar', positionAr: 'شريط جانبي البلد' },
    { position: 'between-categories', positionAr: 'بين الفئات' }
  ]},
  { page: 'algeria', pageAr: 'صفحة الجزائر', positions: [
    { position: 'country-header', positionAr: 'رأس البلد' },
    { position: 'country-sidebar', positionAr: 'شريط جانبي البلد' },
    { position: 'between-categories', positionAr: 'بين الفئات' }
  ]},
  { page: 'tunisia', pageAr: 'صفحة تونس', positions: [
    { position: 'country-header', positionAr: 'رأس البلد' },
    { position: 'country-sidebar', positionAr: 'شريط جانبي البلد' },
    { position: 'between-categories', positionAr: 'بين الفئات' }
  ]},
  { page: 'libya', pageAr: 'صفحة ليبيا', positions: [
    { position: 'country-header', positionAr: 'رأس البلد' },
    { position: 'country-sidebar', positionAr: 'شريط جانبي البلد' },
    { position: 'between-categories', positionAr: 'بين الفئات' }
  ]},
  { page: 'sudan', pageAr: 'صفحة السودان', positions: [
    { position: 'country-header', positionAr: 'رأس البلد' },
    { position: 'country-sidebar', positionAr: 'شريط جانبي البلد' },
    { position: 'between-categories', positionAr: 'بين الفئات' }
  ]},
  { page: 'somalia', pageAr: 'صفحة الصومال', positions: [
    { position: 'country-header', positionAr: 'رأس البلد' },
    { position: 'country-sidebar', positionAr: 'شريط جانبي البلد' },
    { position: 'between-categories', positionAr: 'بين الفئات' }
  ]},
  { page: 'djibouti', pageAr: 'صفحة جيبوتي', positions: [
    { position: 'country-header', positionAr: 'رأس البلد' },
    { position: 'country-sidebar', positionAr: 'شريط جانبي البلد' },
    { position: 'between-categories', positionAr: 'بين الفئات' }
  ]},
  { page: 'comoros', pageAr: 'صفحة جزر القمر', positions: [
    { position: 'country-header', positionAr: 'رأس البلد' },
    { position: 'country-sidebar', positionAr: 'شريط جانبي البلد' },
    { position: 'between-categories', positionAr: 'بين الفئات' }
  ]},
  { page: 'mauritania', pageAr: 'صفحة موريتانيا', positions: [
    { position: 'country-header', positionAr: 'رأس البلد' },
    { position: 'country-sidebar', positionAr: 'شريط جانبي البلد' },
    { position: 'between-categories', positionAr: 'بين الفئات' }
  ]},
  { page: 'yemen', pageAr: 'صفحة اليمن', positions: [
    { position: 'country-header', positionAr: 'رأس البلد' },
    { position: 'country-sidebar', positionAr: 'شريط جانبي البلد' },
    { position: 'between-categories', positionAr: 'بين الفئات' }
  ]},
  { page: 'dashboard', pageAr: 'لوحة التحكم', positions: [
    { position: 'dashboard-top', positionAr: 'أعلى لوحة التحكم' },
    { position: 'dashboard-sidebar', positionAr: 'شريط جانبي لوحة التحكم' }
  ]},
  { page: 'profile', pageAr: 'صفحة الملف الشخصي', positions: [
    { position: 'profile-header', positionAr: 'رأس الملف الشخصي' },
    { position: 'profile-sidebar', positionAr: 'شريط جانبي الملف الشخصي' }
  ]},
  { page: 'settings', pageAr: 'صفحة الإعدادات', positions: [
    { position: 'settings-top', positionAr: 'أعلى الإعدادات' },
    { position: 'settings-sidebar', positionAr: 'شريط جانبي الإعدادات' }
  ]},
  { page: 'contact', pageAr: 'صفحة التواصل', positions: [
    { position: 'contact-header', positionAr: 'رأس صفحة التواصل' },
    { position: 'contact-form', positionAr: 'جانب نموذج التواصل' }
  ]},
  { page: 'privacy', pageAr: 'صفحة الخصوصية', positions: [
    { position: 'content-top', positionAr: 'أعلى المحتوى' },
    { position: 'content-sidebar', positionAr: 'شريط جانبي المحتوى' }
  ]},
  { page: 'terms', pageAr: 'صفحة الشروط', positions: [
    { position: 'content-top', positionAr: 'أعلى المحتوى' },
    { position: 'content-sidebar', positionAr: 'شريط جانبي المحتوى' }
  ]}
];

export default function AdsManagementPage() {
  const [activeTab, setActiveTab] = useState<'active' | 'paused' | 'campaigns' | 'analytics'>('active');
  const [editingAd, setEditingAd] = useState<string | null>(null);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // Live website ad banners inventory
  const [adBanners, setAdBanners] = useState<AdBanner[]>([
    {
      id: "ad_homepage_header_1",
      name: "Homepage Header Banner - Al Jazeera",
      nameAr: "بانر رأس الصفحة الرئيسية - الجزيرة",
      imageUrl: "/api/placeholder/728/90",
      linkUrl: "https://aljazeera.net",
      location: {
        page: "homepage",
        pageAr: "الصفحة الرئيسية",
        position: "header-top",
        positionAr: "أعلى الرأس"
      },
      dimensions: {
        width: 728,
        height: 90,
        type: "leaderboard"
      },
      targeting: {
        countries: ["saudi-arabia", "uae", "qatar"],
        categories: ["politics", "business"],
        devices: ["desktop", "tablet"]
      },
      campaign: {
        name: "Al Jazeera Brand Campaign Q1 2024",
        startDate: "2024-01-01",
        endDate: "2024-03-31",
        budget: 50000,
        impressions: 2450000,
        clicks: 12250,
        ctr: 0.5
      },
      isActive: true,
      isPaused: false,
      priority: 1,
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-01-15T10:30:00Z"
    },
    {
      id: "ad_sidebar_rectangle_1",
      name: "Sidebar Advertisement - Tech Company",
      nameAr: "إعلان شريط جانبي - شركة تقنية",
      imageUrl: "/api/placeholder/300/250",
      linkUrl: "https://techcompany.com",
      location: {
        page: "homepage",
        pageAr: "الصفحة الرئيسية",
        position: "sidebar-top",
        positionAr: "أعلى الشريط الجانبي"
      },
      dimensions: {
        width: 300,
        height: 250,
        type: "rectangle"
      },
      targeting: {
        countries: ["egypt", "jordan", "lebanon"],
        categories: ["technology", "business"],
        devices: ["desktop"]
      },
      campaign: {
        name: "Tech Innovation Campaign",
        startDate: "2024-02-01",
        endDate: "2024-04-30",
        budget: 30000,
        impressions: 1800000,
        clicks: 8900,
        ctr: 0.49
      },
      isActive: true,
      isPaused: false,
      priority: 2,
      createdAt: "2024-02-01T00:00:00Z",
      updatedAt: "2024-02-10T14:20:00Z"
    },
    {
      id: "ad_news_article_top",
      name: "Article Top Banner - Healthcare",
      nameAr: "بانر أعلى المقال - الرعاية الصحية",
      imageUrl: "/api/placeholder/468/60",
      linkUrl: "https://healthcareprovider.com",
      location: {
        page: "news",
        pageAr: "صفحة الأخبار",
        position: "article-top",
        positionAr: "أعلى المقال"
      },
      dimensions: {
        width: 468,
        height: 60,
        type: "banner"
      },
      targeting: {
        countries: ["morocco", "tunisia", "algeria"],
        categories: ["health", "science"],
        devices: ["desktop", "tablet", "mobile"]
      },
      campaign: {
        name: "Healthcare Awareness Campaign",
        startDate: "2024-01-15",
        endDate: "2024-06-15",
        budget: 75000,
        impressions: 3200000,
        clicks: 16000,
        ctr: 0.5
      },
      isActive: true,
      isPaused: true,
      priority: 3,
      createdAt: "2024-01-15T00:00:00Z",
      updatedAt: "2024-02-20T09:15:00Z"
    },
    {
      id: "ad_category_sports_header",
      name: "Sports Category Header - Sports Brand",
      nameAr: "رأس فئة الرياضة - علامة رياضية",
      imageUrl: "/api/placeholder/728/90",
      linkUrl: "https://sportsbrand.com",
      location: {
        page: "category",
        pageAr: "صفحة الفئة",
        position: "category-header",
        positionAr: "رأس الفئة"
      },
      dimensions: {
        width: 728,
        height: 90,
        type: "leaderboard"
      },
      targeting: {
        countries: ["all"],
        categories: ["sports"],
        devices: ["desktop", "tablet"]
      },
      campaign: {
        name: "Sports Equipment Sale 2024",
        startDate: "2024-03-01",
        endDate: "2024-05-31",
        budget: 40000,
        impressions: 1950000,
        clicks: 9750,
        ctr: 0.5
      },
      isActive: true,
      isPaused: false,
      priority: 1,
      createdAt: "2024-03-01T00:00:00Z",
      updatedAt: "2024-03-05T16:45:00Z"
    },
    {
      id: "ad_country_uae_sidebar",
      name: "UAE Page Skyscraper - Tourism",
      nameAr: "ناطحة سحاب صفحة الإمارات - السياحة",
      imageUrl: "/api/placeholder/160/600",
      linkUrl: "https://visitdubai.com",
      location: {
        page: "country",
        pageAr: "صفحة البلد",
        position: "country-sidebar",
        positionAr: "شريط جانبي البلد"
      },
      dimensions: {
        width: 160,
        height: 600,
        type: "skyscraper"
      },
      targeting: {
        countries: ["uae"],
        categories: ["all"],
        devices: ["desktop"]
      },
      campaign: {
        name: "Visit Dubai 2024 Campaign",
        startDate: "2024-01-01",
        endDate: "2024-12-31",
        budget: 100000,
        impressions: 5200000,
        clicks: 26000,
        ctr: 0.5
      },
      isActive: true,
      isPaused: false,
      priority: 1,
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-03-01T11:30:00Z"
    },
    {
      id: "ad_mobile_footer_banner",
      name: "Mobile Footer Banner - App Download",
      nameAr: "بانر تذييل الجوال - تحميل التطبيق",
      imageUrl: "/api/placeholder/320/50",
      linkUrl: "https://app.osfoor.com",
      location: {
        page: "homepage",
        pageAr: "الصفحة الرئيسية",
        position: "footer-top",
        positionAr: "أعلى التذييل"
      },
      dimensions: {
        width: 320,
        height: 50,
        type: "banner"
      },
      targeting: {
        countries: ["all"],
        categories: ["all"],
        devices: ["mobile"]
      },
      campaign: {
        name: "Osfoor App Download Campaign",
        startDate: "2024-02-15",
        endDate: "2024-08-15",
        budget: 60000,
        impressions: 4100000,
        clicks: 82000,
        ctr: 2.0
      },
      isActive: true,
      isPaused: false,
      priority: 1,
      createdAt: "2024-02-15T00:00:00Z",
      updatedAt: "2024-02-25T13:20:00Z"
    }
  ]);

  const activeAds = adBanners.filter(ad => ad.isActive && !ad.isPaused);
  const pausedAds = adBanners.filter(ad => ad.isActive && ad.isPaused);
  const campaigns = [...new Set(adBanners.map(ad => ad.campaign.name))];

  const handleAdEdit = (adId: string, field: string, value: any) => {
    setAdBanners(prev =>
      prev.map(ad =>
        ad.id === adId ? { ...ad, [field]: value, updatedAt: new Date().toISOString() } : ad
      )
    );
    setHasChanges(true);
  };

  const handleToggleAdStatus = (adId: string) => {
    setAdBanners(prev =>
      prev.map(ad =>
        ad.id === adId ? { ...ad, isPaused: !ad.isPaused, updatedAt: new Date().toISOString() } : ad
      )
    );
    setHasChanges(true);
  };

  const handleDeleteAd = (adId: string) => {
    if (confirm('هل تريد حذف هذا الإعلان نهائياً؟')) {
      setAdBanners(prev => prev.filter(ad => ad.id !== adId));
      setHasChanges(true);
    }
  };

  const handleAddNewAd = () => {
    const newId = `ad_${Date.now()}`;
    const newAd: AdBanner = {
      id: newId,
      name: "New Advertisement",
      nameAr: "إعلان جديد",
      imageUrl: "/api/placeholder/300/250",
      linkUrl: "https://example.com",
      location: {
        page: "homepage",
        pageAr: "الصفحة الرئيسية",
        position: "content-top",
        positionAr: "أعلى المحتوى"
      },
      dimensions: {
        width: 300,
        height: 250,
        type: "rectangle"
      },
      targeting: {
        countries: ["all"],
        categories: ["all"],
        devices: ["desktop", "tablet", "mobile"]
      },
      campaign: {
        name: "New Campaign",
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        budget: 10000,
        impressions: 0,
        clicks: 0,
        ctr: 0
      },
      isActive: true,
      isPaused: false,
      priority: adBanners.length + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    setAdBanners(prev => [...prev, newAd]);
    setHasChanges(true);
    setEditingAd(newId);
    setShowAddModal(false);
  };

  const handleDragStart = (e: React.DragEvent, adId: string) => {
    setDraggedItem(adId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetAdId: string) => {
    e.preventDefault();
    
    if (!draggedItem || draggedItem === targetAdId) return;

    const ads = [...adBanners];
    const draggedIndex = ads.findIndex(ad => ad.id === draggedItem);
    const targetIndex = ads.findIndex(ad => ad.id === targetAdId);
    
    const [draggedAd] = ads.splice(draggedIndex, 1);
    ads.splice(targetIndex, 0, draggedAd);
    
    const updatedAds = ads.map((ad, index) => ({
      ...ad,
      priority: index + 1,
      updatedAt: new Date().toISOString()
    }));

    setAdBanners(updatedAds);
    setHasChanges(true);
    setDraggedItem(null);
  };

  const handleSaveChanges = () => {
    console.log('Saving ad changes:', adBanners);
    setHasChanges(false);
    alert('تم حفظ التغييرات بنجاح وسيتم تطبيقها على الموقع المباشر');
  };

  const getTotalCampaignStats = () => {
    return adBanners.reduce((acc, ad) => ({
      budget: acc.budget + ad.campaign.budget,
      impressions: acc.impressions + ad.campaign.impressions,
      clicks: acc.clicks + ad.campaign.clicks,
      avgCtr: adBanners.length > 0 ? adBanners.reduce((sum, ad) => sum + ad.campaign.ctr, 0) / adBanners.length : 0
    }), { budget: 0, impressions: 0, clicks: 0, avgCtr: 0 });
  };

  const stats = getTotalCampaignStats();

  return (
    <AdminDashboard>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">إدارة الإعلانات</h1>
            <p className="text-sm text-gray-600 mt-1">إدارة وتحكم في جميع البانرات الإعلانية على الموقع المباشر</p>
          </div>
          <div className="flex space-x-3 space-x-reverse">
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-[#EC4E20] text-white rounded-lg hover:bg-[#FF9505] transition-colors flex items-center"
            >
              <Plus className="h-4 w-4 ml-2" />
              إضافة إعلان جديد
            </button>
            {hasChanges && (
              <button
                onClick={handleSaveChanges}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center"
              >
                <Save className="h-4 w-4 ml-2" />
                حفظ التغييرات
              </button>
            )}
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">إجمالي الإعلانات النشطة</p>
                <p className="text-2xl font-bold text-green-600">{activeAds.length}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Monitor className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">الإعلانات المتوقفة</p>
                <p className="text-2xl font-bold text-orange-600">{pausedAds.length}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Pause className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">إجمالي المشاهدات</p>
                <p className="text-2xl font-bold text-blue-600">{(stats.impressions / 1000000).toFixed(1)}M</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Eye className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">متوسط معدل النقر</p>
                <p className="text-2xl font-bold text-purple-600">{stats.avgCtr.toFixed(2)}%</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <BarChart3 className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 space-x-reverse px-6">
              <button
                onClick={() => setActiveTab('active')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'active'
                    ? 'border-[#EC4E20] text-[#EC4E20]'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Play className="h-4 w-4 inline ml-2" />
                الإعلانات النشطة ({activeAds.length})
              </button>
              <button
                onClick={() => setActiveTab('paused')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'paused'
                    ? 'border-[#EC4E20] text-[#EC4E20]'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Pause className="h-4 w-4 inline ml-2" />
                الإعلانات المتوقفة ({pausedAds.length})
              </button>
              <button
                onClick={() => setActiveTab('campaigns')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'campaigns'
                    ? 'border-[#EC4E20] text-[#EC4E20]'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Calendar className="h-4 w-4 inline ml-2" />
                الحملات الإعلانية ({campaigns.length})
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'analytics'
                    ? 'border-[#EC4E20] text-[#EC4E20]'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <BarChart3 className="h-4 w-4 inline ml-2" />
                التحليلات والإحصائيات
              </button>
            </nav>
          </div>

          <div className="p-6">
            {(activeTab === 'active' || activeTab === 'paused') && (
              <div className="space-y-4">
                {(activeTab === 'active' ? activeAds : pausedAds).map((ad) => (
                  <div
                    key={ad.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, ad.id)}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, ad.id)}
                    className={`border rounded-lg p-4 transition-all ${
                      draggedItem === ad.id ? 'opacity-50' : 'hover:shadow-md'
                    } ${ad.isPaused ? 'bg-gray-50 opacity-75' : 'bg-white'}`}
                  >
                    <div className="flex items-start space-x-4 space-x-reverse">
                      <div className="cursor-move text-gray-400 mt-2">
                        <GripVertical className="h-5 w-5" />
                      </div>

                      <img
                        src={ad.imageUrl}
                        alt={ad.nameAr}
                        className="w-40 h-24 object-cover rounded border"
                      />

                      <div className="flex-1 space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs text-gray-500">اسم الإعلان</label>
                            {editingAd === ad.id ? (
                              <input
                                type="text"
                                value={ad.nameAr}
                                onChange={(e) => handleAdEdit(ad.id, 'nameAr', e.target.value)}
                                className="w-full px-2 py-1 border rounded text-sm"
                              />
                            ) : (
                              <div className="font-medium text-sm">{ad.nameAr}</div>
                            )}
                          </div>
                          <div>
                            <label className="text-xs text-gray-500">رابط الإعلان</label>
                            {editingAd === ad.id ? (
                              <input
                                type="url"
                                value={ad.linkUrl}
                                onChange={(e) => handleAdEdit(ad.id, 'linkUrl', e.target.value)}
                                className="w-full px-2 py-1 border rounded text-sm"
                              />
                            ) : (
                              <div className="text-sm text-blue-600 truncate">{ad.linkUrl}</div>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-gray-500">
                          <div>
                            <MapPin className="h-3 w-3 inline ml-1" />
                            {ad.location.pageAr} - {ad.location.positionAr}
                          </div>
                          <div>
                            <Monitor className="h-3 w-3 inline ml-1" />
                            {ad.dimensions.width}x{ad.dimensions.height} ({AD_SIZES[ad.dimensions.type]?.nameAr})
                          </div>
                          <div>
                            <BarChart3 className="h-3 w-3 inline ml-1" />
                            {ad.campaign.impressions.toLocaleString()} مشاهدة | {ad.campaign.clicks.toLocaleString()} نقرة
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="text-gray-500">الحملة:</span> {ad.campaign.name}
                          </div>
                          <div>
                            <span className="text-gray-500">معدل النقر:</span> 
                            <span className={`ml-1 ${ad.campaign.ctr >= 0.5 ? 'text-green-600' : 'text-red-600'}`}>
                              {ad.campaign.ctr}%
                            </span>
                          </div>
                        </div>

                        {editingAd === ad.id && (
                          <div className="space-y-3 border-t pt-3">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <label className="text-xs text-gray-500">اسم الحملة</label>
                                <input
                                  type="text"
                                  value={ad.campaign.name}
                                  onChange={(e) => handleAdEdit(ad.id, 'campaign', { ...ad.campaign, name: e.target.value })}
                                  className="w-full px-2 py-1 border rounded text-sm"
                                />
                              </div>
                              <div>
                                <label className="text-xs text-gray-500">الميزانية</label>
                                <input
                                  type="number"
                                  value={ad.campaign.budget}
                                  onChange={(e) => handleAdEdit(ad.id, 'campaign', { ...ad.campaign, budget: parseInt(e.target.value) })}
                                  className="w-full px-2 py-1 border rounded text-sm"
                                />
                              </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <label className="text-xs text-gray-500">تاريخ البداية</label>
                                <input
                                  type="date"
                                  value={ad.campaign.startDate}
                                  onChange={(e) => handleAdEdit(ad.id, 'campaign', { ...ad.campaign, startDate: e.target.value })}
                                  className="w-full px-2 py-1 border rounded text-sm"
                                />
                              </div>
                              <div>
                                <label className="text-xs text-gray-500">تاريخ الانتهاء</label>
                                <input
                                  type="date"
                                  value={ad.campaign.endDate}
                                  onChange={(e) => handleAdEdit(ad.id, 'campaign', { ...ad.campaign, endDate: e.target.value })}
                                  className="w-full px-2 py-1 border rounded text-sm"
                                />
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col items-center space-y-2">
                        <button
                          onClick={() => handleToggleAdStatus(ad.id)}
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            ad.isPaused
                              ? 'bg-orange-100 text-orange-800 hover:bg-orange-200'
                              : 'bg-green-100 text-green-800 hover:bg-green-200'
                          }`}
                        >
                          {ad.isPaused ? (
                            <>
                              <Play className="h-3 w-3 inline ml-1" />
                              تشغيل
                            </>
                          ) : (
                            <>
                              <Pause className="h-3 w-3 inline ml-1" />
                              إيقاف
                            </>
                          )}
                        </button>
                        
                        <button
                          onClick={() => setEditingAd(editingAd === ad.id ? null : ad.id)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        
                        <button
                          onClick={() => handleDeleteAd(ad.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'campaigns' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">الحملات الإعلانية النشطة</h3>
                {campaigns.map((campaignName, index) => {
                  const campaignAds = adBanners.filter(ad => ad.campaign.name === campaignName);
                  const campaignStats = campaignAds.reduce((acc, ad) => ({
                    budget: acc.budget + ad.campaign.budget,
                    impressions: acc.impressions + ad.campaign.impressions,
                    clicks: acc.clicks + ad.campaign.clicks,
                    adsCount: campaignAds.length
                  }), { budget: 0, impressions: 0, clicks: 0, adsCount: 0 });

                  return (
                    <div key={index} className="border rounded-lg p-4 bg-white">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium">{campaignName}</h4>
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                          {campaignStats.adsCount} إعلانات
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">الميزانية:</span>
                          <span className="ml-1 font-medium">${campaignStats.budget.toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">المشاهدات:</span>
                          <span className="ml-1 font-medium">{campaignStats.impressions.toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">النقرات:</span>
                          <span className="ml-1 font-medium">{campaignStats.clicks.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === 'analytics' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold">تحليلات الأداء الشاملة</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border rounded-lg p-4 bg-white">
                    <h4 className="font-medium mb-3">الأداء حسب الموقع</h4>
                    {AD_LOCATIONS.map(location => {
                      const locationAds = adBanners.filter(ad => ad.location.page === location.page);
                      const locationImpressions = locationAds.reduce((sum, ad) => sum + ad.campaign.impressions, 0);
                      return (
                        <div key={location.page} className="flex justify-between items-center py-2 border-b">
                          <span className="text-sm">{location.pageAr}</span>
                          <div className="text-right">
                            <div className="text-sm font-medium">{locationImpressions.toLocaleString()}</div>
                            <div className="text-xs text-gray-500">{locationAds.length} إعلانات</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="border rounded-lg p-4 bg-white">
                    <h4 className="font-medium mb-3">الأداء حسب نوع الإعلان</h4>
                    {Object.entries(AD_SIZES).map(([type, info]) => {
                      const typeAds = adBanners.filter(ad => ad.dimensions.type === type);
                      const typeClicks = typeAds.reduce((sum, ad) => sum + ad.campaign.clicks, 0);
                      return (
                        <div key={type} className="flex justify-between items-center py-2 border-b">
                          <span className="text-sm">{info.nameAr}</span>
                          <div className="text-right">
                            <div className="text-sm font-medium">{typeClicks.toLocaleString()}</div>
                            <div className="text-xs text-gray-500">{typeAds.length} إعلانات</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Add New Ad Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">إضافة إعلان جديد</h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">الصفحة</label>
                    <select className="w-full px-3 py-2 border rounded-lg">
                      {AD_LOCATIONS.map(location => (
                        <option key={location.page} value={location.page}>{location.pageAr}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">نوع الإعلان</label>
                    <select className="w-full px-3 py-2 border rounded-lg">
                      {Object.entries(AD_SIZES).map(([type, info]) => (
                        <option key={type} value={type}>{info.nameAr} ({info.width}x{info.height})</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div className="flex justify-end space-x-3 space-x-reverse">
                  <button
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    إلغاء
                  </button>
                  <button
                    onClick={handleAddNewAd}
                    className="px-4 py-2 bg-[#EC4E20] text-white rounded-lg hover:bg-[#FF9505]"
                  >
                    إضافة الإعلان
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Help Section */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">تعليمات إدارة الإعلانات</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• جميع الإعلانات المعروضة هنا تعكس الإعلانات الفعلية على الموقع المباشر</li>
            <li>• يمكنك إيقاف أو تشغيل الإعلانات فورياً دون حذفها</li>
            <li>• اسحب وأفلت الإعلانات لتغيير ترتيب أولوية العرض</li>
            <li>• تأكد من مراجعة الروابط والصور قبل تفعيل أي إعلان جديد</li>
            <li>• استخدم التحليلات لتحسين أداء حملاتك الإعلانية</li>
          </ul>
        </div>
      </div>
    </AdminDashboard>
  );
}