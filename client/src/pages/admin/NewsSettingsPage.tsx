import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { Search, Edit, Trash2, Plus, Save, GripVertical, Eye, X } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "../../lib/queryClient";

interface NewsCategory {
  id: string;
  name: string;
  nameEn: string;
  isActive: boolean;
  order: number;
  articlesCount: number;
  sources: string[];
  subcategories?: string[];
}

interface PageSettings {
  id: string;
  name: string;
  path: string;
  categories: NewsCategory[];
}

export default function NewsSettingsPage() {
  const [selectedPage, setSelectedPage] = useState("main");
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [editingSources, setEditingSources] = useState<string | null>(null);
  const [newSource, setNewSource] = useState("");

  // Main page categories - reflecting exact website structure
  const [pageSettings, setPageSettings] = useState<Record<string, PageSettings>>({
    main: {
      id: "main",
      name: "الصفحة الرئيسية",
      path: "/",
      categories: [
        {
          id: "politics",
          name: "سياسة", 
          nameEn: "Politics",
          isActive: true,
          order: 1,
          articlesCount: 156,
          sources: ["الجزيرة", "العربية", "رويترز", "BBC عربي"],
          subcategories: ['حكومة', 'انتخابات', 'برلمان', 'دبلوماسية', 'أحزاب', 'قوانين', 'سياسة خارجية', 'محلي']
        },
        {
          id: "sports",
          name: "رياضة",
          nameEn: "Sports", 
          isActive: true,
          order: 2,
          articlesCount: 234,
          sources: ["بي إن سبورتس", "كورة", "جول", "سكاي سبورت"]
        },
        {
          id: "technology",
          name: "تكنولوجيا",
          nameEn: "Technology",
          isActive: true,
          order: 3,
          articlesCount: 189,
          sources: ["تك عربي", "وادي السيليكون", "عالم التقنية"]
        },
        {
          id: "entertainment", 
          name: "ترفيه",
          nameEn: "Entertainment",
          isActive: true,
          order: 4,
          articlesCount: 198,
          sources: ["العربية", "MBC", "روتانا"]
        },
        {
          id: "business",
          name: "أعمال",
          nameEn: "Business",
          isActive: true,
          order: 5,
          articlesCount: 167,
          sources: ["الشرق الأوسط", "الاقتصادية", "فوربس الشرق الأوسط"]
        },
        {
          id: "religion",
          name: "دين", 
          nameEn: "Religion",
          isActive: true,
          order: 6,
          articlesCount: 143,
          sources: ["الأزهر الشريف", "إسلام ويب", "طريق الإسلام"]
        },
        {
          id: "science",
          name: "علوم",
          nameEn: "Science", 
          isActive: true,
          order: 7,
          articlesCount: 98,
          sources: ["مجلة العلوم", "ناسا بالعربية", "العلوم للعموم"]
        },
        {
          id: "health",
          name: "صحة",
          nameEn: "Health",
          isActive: true,
          order: 8,
          articlesCount: 176,
          sources: ["BBC العربية", "الطبي", "ويب طب"]
        },
        {
          id: "culture",
          name: "ثقافة",
          nameEn: "Culture",
          isActive: true,
          order: 9,
          articlesCount: 134,
          sources: ["الإمارات اليوم", "القدس العربي", "الشرق الأوسط"]
        }
      ]
    },
    general: {
      id: "general",
      name: "صفحة الأخبار العامة",
      path: "/general",
      categories: [
        {
          id: "levant",
          name: "بلاد الشام",
          nameEn: "Levant",
          isActive: true,
          order: 1,
          articlesCount: 145,
          sources: ["أخبار سوريا", "أخبار الأردن", "أخبار لبنان", "أخبار فلسطين"]
        },
        {
          id: "gcc",
          name: "مجلس التعاون الخليجي",
          nameEn: "GCC",
          isActive: true,
          order: 2,
          articlesCount: 198,
          sources: ["أخبار السعودية", "أخبار الإمارات", "أخبار قطر", "أخبار الكويت", "أخبار البحرين", "أخبار عمان"]
        },
        {
          id: "north-africa",
          name: "شمال أفريقيا",
          nameEn: "North Africa",
          isActive: true,
          order: 3,
          articlesCount: 167,
          sources: ["أخبار المغرب", "أخبار تونس", "أخبار الجزائر", "أخبار ليبيا"]
        },
        {
          id: "egypt",
          name: "مصر",
          nameEn: "Egypt",
          isActive: true,
          order: 4,
          articlesCount: 234,
          sources: ["الأهرام", "اليوم السابع", "مصراوي", "أخبار اليوم"]
        },
        {
          id: "east-africa",
          name: "شرق أفريقيا",
          nameEn: "East Africa",
          isActive: true,
          order: 5,
          articlesCount: 89,
          sources: ["أخبار السودان", "أخبار الصومال", "أخبار جيبوتي"]
        },
        {
          id: "us",
          name: "الولايات المتحدة",
          nameEn: "United States",
          isActive: true,
          order: 6,
          articlesCount: 76,
          sources: ["عرب أمريكا", "الجالية العربية", "أخبار المهاجرين"]
        },
        {
          id: "europe",
          name: "أوروبا",
          nameEn: "Europe",
          isActive: true,
          order: 7,
          articlesCount: 124,
          sources: ["عرب أوروبا", "الجالية الأوروبية", "أخبار المسلمين"]
        },
        {
          id: "world",
          name: "العالم",
          nameEn: "World",
          isActive: true,
          order: 8,
          articlesCount: 189,
          sources: ["بي بي سي عربي", "سي إن إن عربية", "رويترز عربي", "فرانس 24"]
        }
      ]
    },
    sports: {
      id: "sports",
      name: "صفحة الرياضة",
      path: "/sports",
      categories: [
        {
          id: "football",
          name: "كرة القدم",
          nameEn: "Football",
          isActive: true,
          order: 1,
          articlesCount: 234,
          sources: ["بي إن سبورتس", "كورة", "جول", "فيفا"]
        },
        {
          id: "basketball", 
          name: "كرة السلة",
          nameEn: "Basketball",
          isActive: true,
          order: 2,
          articlesCount: 89,
          sources: ["ESPN", "NBA العربية", "كرة السلة العربية"]
        },
        {
          id: "tennis",
          name: "التنس",
          nameEn: "Tennis",
          isActive: true,
          order: 3,
          articlesCount: 67,
          sources: ["ATP", "WTA", "يورو سبورت"]
        },
        {
          id: "swimming",
          name: "السباحة",
          nameEn: "Swimming",
          isActive: true,
          order: 4,
          articlesCount: 45,
          sources: ["FINA", "السباحة العربية", "أولمبياد"]
        }
      ]
    },
    technology: {
      id: "technology",
      name: "صفحة التكنولوجيا",
      path: "/technology",
      categories: [
        {
          id: "ai",
          name: "الذكاء الاصطناعي",
          nameEn: "AI",
          isActive: true,
          order: 1,
          articlesCount: 156,
          sources: ["تك عربي", "وادي السيليكون", "الذكاء الاصطناعي بالعربية"]
        },
        {
          id: "mobile",
          name: "الهواتف الذكية",
          nameEn: "Mobile",
          isActive: true,
          order: 2,
          articlesCount: 198,
          sources: ["GSM Arena", "موبايل عربي", "تقنيات الهاتف"]
        },
        {
          id: "software",
          name: "البرمجيات",
          nameEn: "Software",
          isActive: true,
          order: 3,
          articlesCount: 123,
          sources: ["GitHub", "Stack Overflow", "مطوري العرب"]
        }
      ]
    },
    entertainment: {
      id: "entertainment",
      name: "صفحة الترفيه",
      path: "/entertainment",
      categories: [
        {
          id: "movies",
          name: "الأفلام",
          nameEn: "Movies",
          isActive: true,
          order: 1,
          articlesCount: 245,
          sources: ["IMDb", "روتانا سينما", "أفلام عربية"]
        },
        {
          id: "music",
          name: "الموسيقى",
          nameEn: "Music",
          isActive: true,
          order: 2,
          articlesCount: 189,
          sources: ["Spotify", "أنغامي", "موسيقى عربية"]
        },
        {
          id: "tv-shows",
          name: "المسلسلات",
          nameEn: "TV Shows",
          isActive: true,
          order: 3,
          articlesCount: 167,
          sources: ["Netflix", "MBC", "دراما عربية"]
        }
      ]
    },
    business: {
      id: "business",
      name: "صفحة الأعمال",
      path: "/business",
      categories: [
        {
          id: "economy",
          name: "الاقتصاد",
          nameEn: "Economy",
          isActive: true,
          order: 1,
          articlesCount: 234,
          sources: ["الشرق الأوسط", "الاقتصادية", "بلومبرغ العربية"]
        },
        {
          id: "stock-market",
          name: "البورصة",
          nameEn: "Stock Market",
          isActive: true,
          order: 2,
          articlesCount: 178,
          sources: ["تداول", "دبي المالي", "مؤشرات البورصة"]
        },
        {
          id: "startups",
          name: "الشركات الناشئة",
          nameEn: "Startups",
          isActive: true,
          order: 3,
          articlesCount: 145,
          sources: ["Wamda", "ستارت أب عرب", "رواد الأعمال"]
        }
      ]
    },
    religion: {
      id: "religion",
      name: "صفحة الدين",
      path: "/religion",
      categories: [
        {
          id: "quran",
          name: "القرآن الكريم",
          nameEn: "Quran",
          isActive: true,
          order: 1,
          articlesCount: 189,
          sources: ["الأزهر الشريف", "إسلام ويب", "طريق الإسلام"]
        },
        {
          id: "hadith",
          name: "الحديث الشريف",
          nameEn: "Hadith",
          isActive: true,
          order: 2,
          articlesCount: 156,
          sources: ["دار الإفتاء", "الحديث الشريف", "السنة النبوية"]
        },
        {
          id: "fiqh",
          name: "الفقه",
          nameEn: "Fiqh",
          isActive: true,
          order: 3,
          articlesCount: 134,
          sources: ["الفقه الإسلامي", "دار الإفتاء", "علماء المسلمين"]
        }
      ]
    },
    science: {
      id: "science",
      name: "صفحة العلوم",
      path: "/science",
      categories: [
        {
          id: "astronomy",
          name: "علم الفلك",
          nameEn: "Astronomy",
          isActive: true,
          order: 1,
          articlesCount: 123,
          sources: ["ناسا بالعربية", "العلوم الفلكية", "الفضاء العربي"]
        },
        {
          id: "physics",
          name: "الفيزياء",
          nameEn: "Physics",
          isActive: true,
          order: 2,
          articlesCount: 98,
          sources: ["مجلة العلوم", "الفيزياء بالعربية", "العلوم للعموم"]
        },
        {
          id: "chemistry",
          name: "الكيمياء",
          nameEn: "Chemistry",
          isActive: true,
          order: 3,
          articlesCount: 87,
          sources: ["الكيمياء العربية", "علوم الكيمياء", "مختبرات العلوم"]
        }
      ]
    },
    health: {
      id: "health",
      name: "صفحة الصحة",
      path: "/health",
      categories: [
        {
          id: "medicine",
          name: "الطب",
          nameEn: "Medicine",
          isActive: true,
          order: 1,
          articlesCount: 234,
          sources: ["ويب طب", "الطبي", "طب اليوم"]
        },
        {
          id: "nutrition",
          name: "التغذية",
          nameEn: "Nutrition",
          isActive: true,
          order: 2,
          articlesCount: 167,
          sources: ["التغذية الصحية", "أخصائي التغذية", "صحتك"]
        },
        {
          id: "fitness",
          name: "اللياقة البدنية",
          nameEn: "Fitness",
          isActive: true,
          order: 3,
          articlesCount: 145,
          sources: ["اللياقة العربية", "تمارين رياضية", "صحة ولياقة"]
        }
      ]
    },
    culture: {
      id: "culture",
      name: "صفحة الثقافة",
      path: "/culture",
      categories: [
        {
          id: "literature",
          name: "الأدب",
          nameEn: "Literature",
          isActive: true,
          order: 1,
          articlesCount: 198,
          sources: ["الأدب العربي", "دار الكتب", "مكتبة الإسكندرية"]
        },
        {
          id: "art",
          name: "الفنون",
          nameEn: "Art",
          isActive: true,
          order: 2,
          articlesCount: 156,
          sources: ["الفنون العربية", "متاحف العرب", "التراث الفني"]
        },
        {
          id: "heritage",
          name: "التراث",
          nameEn: "Heritage",
          isActive: true,
          order: 3,
          articlesCount: 134,
          sources: ["التراث العربي", "الثقافة الشعبية", "الموروث العربي"]
        }
      ]
    },
    "saudi-arabia": {
      id: "saudi-arabia",
      name: "صفحة السعودية", 
      path: "/countries/saudi-arabia",
      categories: [
        {
          id: "saudi-politics",
          name: "السياسة السعودية",
          nameEn: "Saudi Politics",
          isActive: true,
          order: 1,
          articlesCount: 145,
          sources: ["واس", "الرياض", "عكاظ", "سبق"]
        },
        {
          id: "saudi-economy",
          name: "الاقتصاد السعودي", 
          nameEn: "Saudi Economy",
          isActive: true,
          order: 2,
          articlesCount: 178,
          sources: ["الاقتصادية", "مال", "أرقام", "تداول"]
        },
        {
          id: "saudi-society",
          name: "المجتمع السعودي",
          nameEn: "Saudi Society",
          isActive: true,
          order: 3,
          articlesCount: 134,
          sources: ["الرياض", "مكة", "المدينة"]
        }
      ]
    },
    uae: {
      id: "uae",
      name: "صفحة الإمارات",
      path: "/countries/uae",
      categories: [
        {
          id: "uae-politics",
          name: "السياسة الإماراتية",
          nameEn: "UAE Politics",
          isActive: true,
          order: 1,
          articlesCount: 123,
          sources: ["وام", "الإمارات اليوم", "البيان"]
        },
        {
          id: "uae-economy",
          name: "الاقتصاد الإماراتي",
          nameEn: "UAE Economy",
          isActive: true,
          order: 2,
          articlesCount: 156,
          sources: ["الاقتصادي", "الخليج", "دبي المالي"]
        },
        {
          id: "uae-society",
          name: "المجتمع الإماراتي",
          nameEn: "UAE Society",
          isActive: true,
          order: 3,
          articlesCount: 98,
          sources: ["الإمارات اليوم", "الخليج", "البيان"]
        }
      ]
    },
    egypt: {
      id: "egypt",
      name: "صفحة مصر",
      path: "/countries/egypt",
      categories: [
        {
          id: "egypt-politics",
          name: "السياسة المصرية",
          nameEn: "Egypt Politics",
          isActive: true,
          order: 1,
          articlesCount: 234,
          sources: ["الأهرام", "اليوم السابع", "مصراوي"]
        },
        {
          id: "egypt-economy",
          name: "الاقتصاد المصري",
          nameEn: "Egypt Economy",
          isActive: true,
          order: 2,
          articlesCount: 189,
          sources: ["البورصة", "المال", "الاقتصادي"]
        },
        {
          id: "egypt-culture",
          name: "الثقافة المصرية",
          nameEn: "Egypt Culture",
          isActive: true,
          order: 3,
          articlesCount: 167,
          sources: ["أخبار الأدب", "الأهرام", "روز اليوسف"]
        }
      ]
    },
    qatar: {
      id: "qatar",
      name: "صفحة قطر",
      path: "/countries/qatar",
      categories: [
        {
          id: "qatar-politics",
          name: "السياسة القطرية",
          nameEn: "Qatar Politics",
          isActive: true,
          order: 1,
          articlesCount: 87,
          sources: ["قنا", "الراية", "الشرق"]
        },
        {
          id: "qatar-economy",
          name: "الاقتصاد القطري",
          nameEn: "Qatar Economy",
          isActive: true,
          order: 2,
          articlesCount: 134,
          sources: ["الاقتصادية", "قطر للبورصة", "الشرق"]
        },
        {
          id: "qatar-sports",
          name: "الرياضة القطرية",
          nameEn: "Qatar Sports",
          isActive: true,
          order: 3,
          articlesCount: 156,
          sources: ["بي إن سبورتس", "الراية الرياضي", "كأس العالم"]
        }
      ]
    },
    kuwait: {
      id: "kuwait",
      name: "صفحة الكويت",
      path: "/countries/kuwait",
      categories: [
        {
          id: "kuwait-politics",
          name: "السياسة الكويتية",
          nameEn: "Kuwait Politics",
          isActive: true,
          order: 1,
          articlesCount: 98,
          sources: ["كونا", "الأنباء", "الراي"]
        },
        {
          id: "kuwait-economy",
          name: "الاقتصاد الكويتي",
          nameEn: "Kuwait Economy",
          isActive: true,
          order: 2,
          articlesCount: 123,
          sources: ["الاقتصادية", "بورصة الكويت", "الراي"]
        },
        {
          id: "kuwait-society",
          name: "المجتمع الكويتي",
          nameEn: "Kuwait Society",
          isActive: true,
          order: 3,
          articlesCount: 87,
          sources: ["الأنباء", "الوطن", "الراي"]
        }
      ]
    },
    lebanon: {
      id: "lebanon",
      name: "صفحة لبنان",
      path: "/countries/lebanon",
      categories: [
        {
          id: "lebanon-politics",
          name: "السياسة اللبنانية",
          nameEn: "Lebanon Politics",
          isActive: true,
          order: 1,
          articlesCount: 189,
          sources: ["النهار", "الأخبار", "المستقبل"]
        },
        {
          id: "lebanon-economy",
          name: "الاقتصاد اللبناني",
          nameEn: "Lebanon Economy",
          isActive: true,
          order: 2,
          articlesCount: 156,
          sources: ["الاقتصاد والأعمال", "النهار", "التجارة"]
        },
        {
          id: "lebanon-culture",
          name: "الثقافة اللبنانية",
          nameEn: "Lebanon Culture",
          isActive: true,
          order: 3,
          articlesCount: 134,
          sources: ["النهار", "الأخبار", "الفنون"]
        }
      ]
    },
    jordan: {
      id: "jordan",
      name: "صفحة الأردن",
      path: "/countries/jordan",
      categories: [
        {
          id: "jordan-politics",
          name: "السياسة الأردنية",
          nameEn: "Jordan Politics",
          isActive: true,
          order: 1,
          articlesCount: 145,
          sources: ["بترا", "الرأي", "الغد"]
        },
        {
          id: "jordan-economy",
          name: "الاقتصاد الأردني",
          nameEn: "Jordan Economy",
          isActive: true,
          order: 2,
          articlesCount: 123,
          sources: ["الاقتصادي", "بورصة عمان", "الغد"]
        },
        {
          id: "jordan-tourism",
          name: "السياحة الأردنية",
          nameEn: "Jordan Tourism",
          isActive: true,
          order: 3,
          articlesCount: 98,
          sources: ["السياحة الأردنية", "البتراء", "الرأي"]
        }
      ]
    }
  });

  const availablePages = [
    { id: "main", name: "الصفحة الرئيسية", path: "/" },
    { id: "general", name: "صفحة الأخبار العامة", path: "/general" },
    { id: "sports", name: "صفحة الرياضة", path: "/sports" },
    { id: "technology", name: "صفحة التكنولوجيا", path: "/technology" },
    { id: "entertainment", name: "صفحة الترفيه", path: "/entertainment" },
    { id: "business", name: "صفحة الأعمال", path: "/business" },
    { id: "religion", name: "صفحة الدين", path: "/religion" },
    { id: "science", name: "صفحة العلوم", path: "/science" },
    { id: "health", name: "صفحة الصحة", path: "/health" },
    { id: "culture", name: "صفحة الثقافة", path: "/culture" },
    { id: "saudi-arabia", name: "صفحة السعودية", path: "/countries/saudi-arabia" },
    { id: "uae", name: "صفحة الإمارات", path: "/countries/uae" },
    { id: "egypt", name: "صفحة مصر", path: "/countries/egypt" },
    { id: "qatar", name: "صفحة قطر", path: "/countries/qatar" },
    { id: "kuwait", name: "صفحة الكويت", path: "/countries/kuwait" },
    { id: "bahrain", name: "صفحة البحرين", path: "/countries/bahrain" },
    { id: "oman", name: "صفحة عمان", path: "/countries/oman" },
    { id: "lebanon", name: "صفحة لبنان", path: "/countries/lebanon" },
    { id: "syria", name: "صفحة سوريا", path: "/countries/syria" },
    { id: "jordan", name: "صفحة الأردن", path: "/countries/jordan" },
    { id: "palestine", name: "صفحة فلسطين", path: "/countries/palestine" },
    { id: "iraq", name: "صفحة العراق", path: "/countries/iraq" },
    { id: "libya", name: "صفحة ليبيا", path: "/countries/libya" },
    { id: "tunisia", name: "صفحة تونس", path: "/countries/tunisia" },
    { id: "algeria", name: "صفحة الجزائر", path: "/countries/algeria" },
    { id: "morocco", name: "صفحة المغرب", path: "/countries/morocco" },
    { id: "sudan", name: "صفحة السودان", path: "/countries/sudan" },
    { id: "somalia", name: "صفحة الصومال", path: "/countries/somalia" },
    { id: "djibouti", name: "صفحة جيبوتي", path: "/countries/djibouti" },
    { id: "comoros", name: "صفحة جزر القمر", path: "/countries/comoros" },
    { id: "mauritania", name: "صفحة موريتانيا", path: "/countries/mauritania" },
    { id: "yemen", name: "صفحة اليمن", path: "/countries/yemen" }
  ];

  const currentPage = pageSettings[selectedPage] || pageSettings.main;
  const currentCategories = [...currentPage.categories].sort((a, b) => a.order - b.order);

  const handleCategoryEdit = (categoryId: string, field: string, value: string) => {
    setPageSettings(prev => ({
      ...prev,
      [selectedPage]: {
        ...prev[selectedPage],
        categories: prev[selectedPage].categories.map(cat =>
          cat.id === categoryId ? { ...cat, [field]: value } : cat
        )
      }
    }));
    setHasChanges(true);
  };

  const handleAddCategory = () => {
    const newId = `category_${Date.now()}`;
    const newOrder = Math.max(...currentCategories.map(c => c.order)) + 1;
    
    setPageSettings(prev => ({
      ...prev,
      [selectedPage]: {
        ...prev[selectedPage],
        categories: [
          ...prev[selectedPage].categories,
          {
            id: newId,
            name: "فئة جديدة",
            nameEn: "New Category",
            isActive: true,
            order: newOrder,
            articlesCount: 0,
            sources: []
          }
        ]
      }
    }));
    setHasChanges(true);
    setEditingCategory(newId);
  };

  const handleDeleteCategory = (categoryId: string) => {
    if (confirm('هل تريد حذف هذه الفئة؟')) {
      setPageSettings(prev => ({
        ...prev,
        [selectedPage]: {
          ...prev[selectedPage],
          categories: prev[selectedPage].categories.filter(cat => cat.id !== categoryId)
        }
      }));
      setHasChanges(true);
    }
  };

  const handleToggleCategory = (categoryId: string) => {
    setPageSettings(prev => ({
      ...prev,
      [selectedPage]: {
        ...prev[selectedPage],
        categories: prev[selectedPage].categories.map(cat =>
          cat.id === categoryId ? { ...cat, isActive: !cat.isActive } : cat
        )
      }
    }));
    setHasChanges(true);
  };

  const handleDragStart = (e: React.DragEvent, categoryId: string) => {
    setDraggedItem(categoryId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetCategoryId: string) => {
    e.preventDefault();
    
    if (!draggedItem || draggedItem === targetCategoryId) return;

    const categories = [...currentCategories];
    const draggedIndex = categories.findIndex(c => c.id === draggedItem);
    const targetIndex = categories.findIndex(c => c.id === targetCategoryId);
    
    const [draggedCategory] = categories.splice(draggedIndex, 1);
    categories.splice(targetIndex, 0, draggedCategory);
    
    // Update order values
    const updatedCategories = categories.map((cat, index) => ({
      ...cat,
      order: index + 1
    }));

    setPageSettings(prev => ({
      ...prev,
      [selectedPage]: {
        ...prev[selectedPage],
        categories: updatedCategories
      }
    }));
    
    setHasChanges(true);
    setDraggedItem(null);
  };

  const queryClient = useQueryClient();

  const savePageSettingsMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest('POST', '/api/page-settings', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/page-settings'] });
      queryClient.invalidateQueries({ queryKey: ['/api/page-settings/main'] });
      setHasChanges(false);
      alert('تم حفظ التغييرات بنجاح');
    },
    onError: (error: any) => {
      alert(`خطأ في حفظ البيانات: ${error.message}`);
    },
  });

  const handleSaveChanges = () => {
    const currentPageData = pageSettings[selectedPage];
    savePageSettingsMutation.mutate({
      pageId: selectedPage,
      name: currentPageData.name,
      path: currentPageData.path,
      categories: currentPageData.categories,
    });
  };

  const handlePreviewPage = () => {
    // Open the actual page in a new tab
    window.open(currentPage.path, '_blank');
  };

  const handleAddSource = (categoryId: string) => {
    if (newSource.trim()) {
      setPageSettings(prev => ({
        ...prev,
        [selectedPage]: {
          ...prev[selectedPage],
          categories: prev[selectedPage].categories.map(cat =>
            cat.id === categoryId 
              ? { ...cat, sources: [...cat.sources, newSource.trim()] }
              : cat
          )
        }
      }));
      setNewSource("");
      setHasChanges(true);
    }
  };

  const handleRemoveSource = (categoryId: string, sourceIndex: number) => {
    setPageSettings(prev => ({
      ...prev,
      [selectedPage]: {
        ...prev[selectedPage],
        categories: prev[selectedPage].categories.map(cat =>
          cat.id === categoryId 
            ? { ...cat, sources: cat.sources.filter((_, index) => index !== sourceIndex) }
            : cat
        )
      }
    }));
    setHasChanges(true);
  };

  return (
    <AdminDashboard>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">إعدادات الأخبار</h1>
            <p className="text-sm text-gray-600 mt-1">إدارة فئات الأخبار لجميع صفحات الموقع</p>
          </div>
          <div className="flex space-x-3 space-x-reverse">
            <button
              onClick={handlePreviewPage}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
            >
              <Eye className="h-4 w-4 ml-2" />
              معاينة الصفحة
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

        {/* Page Selector */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold mb-4">اختر الصفحة للتعديل</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
            {availablePages.map(page => (
              <button
                key={page.id}
                onClick={() => setSelectedPage(page.id)}
                className={`p-4 rounded-lg border-2 transition-colors ${
                  selectedPage === page.id
                    ? 'border-[#EC4E20] bg-orange-50 text-[#EC4E20]'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="text-sm font-medium">{page.name}</div>
                <div className="text-xs text-gray-500 mt-1">{page.path}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Current Page Categories */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold">فئات {currentPage.name}</h2>
            <button
              onClick={handleAddCategory}
              className="px-4 py-2 bg-[#EC4E20] text-white rounded-lg hover:bg-[#FF9505] transition-colors flex items-center"
            >
              <Plus className="h-4 w-4 ml-2" />
              إضافة فئة
            </button>
          </div>

          <div className="space-y-4">
            {currentCategories.map((category) => (
              <div
                key={category.id}
                draggable
                onDragStart={(e) => handleDragStart(e, category.id)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, category.id)}
                className={`border rounded-lg p-4 transition-all ${
                  draggedItem === category.id ? 'opacity-50' : 'hover:shadow-md'
                } ${!category.isActive ? 'bg-gray-50 opacity-75' : 'bg-white'}`}
              >
                <div className="flex items-center space-x-4 space-x-reverse">
                  {/* Drag Handle */}
                  <div className="cursor-move text-gray-400">
                    <GripVertical className="h-5 w-5" />
                  </div>

                  {/* Category Info */}
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
                    <div>
                      {editingCategory === category.id ? (
                        <input
                          type="text"
                          value={category.name}
                          onChange={(e) => handleCategoryEdit(category.id, 'name', e.target.value)}
                          onBlur={() => setEditingCategory(null)}
                          onKeyPress={(e) => e.key === 'Enter' && setEditingCategory(null)}
                          className="w-full px-2 py-1 border rounded focus:outline-none focus:ring-2 focus:ring-[#EC4E20]"
                          autoFocus
                        />
                      ) : (
                        <div className="font-medium">{category.name}</div>
                      )}
                      <div className="text-sm text-gray-500">{category.nameEn}</div>
                    </div>

                    <div className="text-sm text-gray-600">
                      {category.articlesCount} مقال
                    </div>

                    <div className="text-sm text-gray-600">
                      {category.sources.length} مصدر
                    </div>

                    <div className="flex items-center space-x-2 space-x-reverse">
                      <button
                        onClick={() => handleToggleCategory(category.id)}
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          category.isActive
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {category.isActive ? 'نشط' : 'معطل'}
                      </button>
                      
                      <button
                        onClick={() => setEditingCategory(category.id)}
                        className="text-blue-600 hover:text-blue-800"
                        title="تعديل الاسم"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      
                      <button
                        onClick={() => handleDeleteCategory(category.id)}
                        className="text-red-600 hover:text-red-800"
                        title="حذف الفئة"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Sources */}
                <div className="mt-3 pl-9">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-xs text-gray-500">المصادر:</div>
                    <button
                      onClick={() => setEditingSources(editingSources === category.id ? null : category.id)}
                      className="text-xs text-blue-600 hover:text-blue-800"
                    >
                      {editingSources === category.id ? 'إغلاق' : 'تعديل المصادر'}
                    </button>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-1">
                      {category.sources.map((source, index) => (
                        <div
                          key={index}
                          className="flex items-center px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                        >
                          <span>{source}</span>
                          {editingSources === category.id && (
                            <button
                              onClick={() => handleRemoveSource(category.id, index)}
                              className="mr-1 text-red-500 hover:text-red-700"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {editingSources === category.id && (
                      <div className="flex items-center space-x-2 space-x-reverse">
                        <input
                          type="text"
                          value={newSource}
                          onChange={(e) => setNewSource(e.target.value)}
                          placeholder="إضافة مصدر جديد..."
                          className="flex-1 px-3 py-1 border rounded text-xs focus:outline-none focus:ring-2 focus:ring-[#EC4E20]"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              handleAddSource(category.id);
                            }
                          }}
                        />
                        <button
                          onClick={() => handleAddSource(category.id)}
                          className="px-3 py-1 bg-[#EC4E20] text-white rounded text-xs hover:bg-[#FF9505] transition-colors"
                        >
                          إضافة
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Help Text */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">تعليمات الاستخدام</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• اسحب وأفلت الفئات لإعادة ترتيبها</li>
            <li>• انقر على أيقونة التعديل لتغيير اسم الفئة</li>
            <li>• استخدم زر التفعيل/الإلغاء لإظهار أو إخفاء الفئات</li>
            <li>• لا تنس حفظ التغييرات بعد الانتهاء</li>
          </ul>
        </div>
      </div>
    </AdminDashboard>
  );
}