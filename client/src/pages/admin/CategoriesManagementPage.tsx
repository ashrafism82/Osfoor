import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { Search, Plus, Edit, Trash2, Eye, Tag, ExternalLink, Settings, GripVertical } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

interface Category {
  id: string;
  name: string;
  nameEn: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  articlesCount: number;
  isActive: boolean;
  createdAt: string;
  order: number;
  parentCategory?: string;
}

export default function CategoriesManagementPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPage, setSelectedPage] = useState("news");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [addForm, setAddForm] = useState({
    name: '',
    nameEn: '',
    description: '',
    icon: '',
    color: '#3B82F6'
  });
  const [editForm, setEditForm] = useState({
    name: '',
    nameEn: '',
    description: '',
    icon: '',
    color: '#3B82F6'
  });

  // Drag and drop functionality
  const [draggedItem, setDraggedItem] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, categoryId: string) => {
    setDraggedItem(categoryId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    
    if (!draggedItem || draggedItem === targetId) return;

    const currentPageCategories = [...categories];
    const draggedIndex = currentPageCategories.findIndex(cat => cat.id === draggedItem);
    const targetIndex = currentPageCategories.findIndex(cat => cat.id === targetId);

    // Remove dragged item and insert at target position
    const [draggedCategory] = currentPageCategories.splice(draggedIndex, 1);
    currentPageCategories.splice(targetIndex, 0, draggedCategory);

    // Update order values
    const updatedPageCategories = currentPageCategories.map((cat, index) => ({
      ...cat,
      order: index + 1
    }));

    // Update the full categories list
    const newAllCategories = allCategories.map(cat => {
      const updatedCat = updatedPageCategories.find(updated => updated.id === cat.id);
      return updatedCat || cat;
    });

    setAllCategories(newAllCategories);
    setDraggedItem(null);
    console.log('تم إعادة ترتيب التصنيفات');
  };

  // Button handlers
  const handleEditCategory = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    if (category) {
      setEditingCategory(category);
      setEditForm({
        name: category.name,
        nameEn: category.nameEn,
        description: category.description,
        icon: category.icon,
        color: category.color
      });
      setShowEditModal(true);
    }
  };

  const handleDeleteCategory = (categoryId: string) => {
    if (confirm('هل تريد حذف هذا التصنيف؟ سيتم حذف جميع المقالات المرتبطة به.')) {
      console.log('حذف التصنيف:', categoryId);
    }
  };

  const handleViewCategory = (categorySlug: string) => {
    window.open(`/${categorySlug}`, '_blank');
  };

  const handleAddNewCategory = () => {
    setShowAddModal(true);
  };

  const handleSaveNewCategory = () => {
    if (!addForm.name || !addForm.nameEn || !addForm.description || !addForm.icon) {
      alert('يرجى ملء جميع الحقول المطلوبة');
      return;
    }
    
    console.log('إضافة تصنيف جديد:', addForm);
    setShowAddModal(false);
    setAddForm({ name: '', nameEn: '', description: '', icon: '', color: '#3B82F6' });
  };

  const handleCancelAdd = () => {
    setShowAddModal(false);
    setAddForm({ name: '', nameEn: '', description: '', icon: '', color: '#3B82F6' });
  };

  const handleSaveCategory = () => {
    if (!editForm.name || !editForm.nameEn || !editForm.description || !editForm.icon) {
      alert('يرجى ملء جميع الحقول المطلوبة');
      return;
    }
    
    console.log('حفظ تعديلات التصنيف:', editingCategory?.id, editForm);
    setShowEditModal(false);
    setEditingCategory(null);
    setEditForm({ name: '', nameEn: '', description: '', icon: '', color: '#3B82F6' });
  };

  const handleCancelEdit = () => {
    setShowEditModal(false);
    setEditingCategory(null);
    setEditForm({ name: '', nameEn: '', description: '', icon: '', color: '#3B82F6' });
  };

  const [allCategories, setAllCategories] = useState<Category[]>([
    // Business subcategories - exactly 8 as built
    {
      id: "markets",
      name: "الأسواق المالية",
      nameEn: "Financial Markets",
      slug: "business/markets",
      articlesCount: 145,
      description: "أسعار الأسهم والبورصات ومؤشرات الأسواق المالية",
      isActive: true,
      icon: "📈",
      color: "#3B82F6",
      createdAt: "2024-01-15",
      order: 1,
      parentCategory: "business"
    },
    {
      id: "companies",
      name: "الشركات",
      nameEn: "Companies",
      slug: "business/companies",
      articlesCount: 289,
      description: "أخبار الشركات الكبرى وتطوراتها في المنطقة",
      isActive: true,
      icon: "🏢",
      color: "#10B981",
      createdAt: "2024-01-15",
      order: 2,
      parentCategory: "business"
    },
    {
      id: "economy",
      name: "الاقتصاد",
      nameEn: "Economy",
      slug: "business/economy",
      articlesCount: 167,
      description: "التطورات الاقتصادية والنمو وسياسات المالية العامة",
      isActive: true,
      icon: "💰",
      color: "#F59E0B",
      createdAt: "2024-01-15",
      order: 3,
      parentCategory: "business"
    },
    {
      id: "real-estate",
      name: "العقارات",
      nameEn: "Real Estate",
      slug: "business/real-estate",
      articlesCount: 98,
      description: "سوق العقارات والمشاريع السكنية والاستثمارية",
      isActive: true,
      icon: "🏠",
      color: "#EF4444",
      createdAt: "2024-01-15",
      order: 4,
      parentCategory: "business"
    },
    {
      id: "energy",
      name: "الطاقة",
      nameEn: "Energy",
      slug: "business/energy",
      articlesCount: 76,
      description: "قطاع النفط والغاز والطاقة المتجددة",
      isActive: true,
      icon: "⚡",
      color: "#8B5CF6",
      createdAt: "2024-01-15",
      order: 5,
      parentCategory: "business"
    },
    {
      id: "finance",
      name: "التمويل",
      nameEn: "Finance",
      slug: "business/finance",
      articlesCount: 123,
      description: "الخدمات المصرفية والتمويل والتقنيات المالية",
      isActive: true,
      icon: "💳",
      color: "#EC4899",
      createdAt: "2024-01-15",
      order: 6,
      parentCategory: "business"
    },
    {
      id: "entrepreneurship",
      name: "ريادة الأعمال",
      nameEn: "Entrepreneurship",
      slug: "business/entrepreneurship",
      articlesCount: 54,
      description: "الشركات الناشئة وحاضنات الأعمال والابتكار",
      isActive: true,
      icon: "🚀",
      color: "#06B6D4",
      createdAt: "2024-01-15",
      order: 7,
      parentCategory: "business"
    },
    {
      id: "trading",
      name: "التداول",
      nameEn: "Trading",
      slug: "business/trading",
      articlesCount: 87,
      description: "تداول الأسهم والسلع والعملات الرقمية",
      isActive: true,
      icon: "📊",
      color: "#059669",
      createdAt: "2024-01-15",
      order: 8,
      parentCategory: "business"
    },

    // Sports subcategories - exactly as built in SportsColumns.tsx
    { id: "football", name: "كرة القدم", nameEn: "Football", slug: "sports/football", articlesCount: 234, description: "أخبار كرة القدم المحلية والعالمية", isActive: true, icon: "🏆", color: "#10B981", createdAt: "2024-01-15", order: 1, parentCategory: "sports" },
    { id: "basketball", name: "كرة السلة", nameEn: "Basketball", slug: "sports/basketball", articlesCount: 89, description: "أخبار كرة السلة العربية والعالمية", isActive: true, icon: "🎯", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "sports" },
    { id: "tennis", name: "التنس", nameEn: "Tennis", slug: "sports/tennis", articlesCount: 67, description: "بطولات التنس والأخبار الرياضية", isActive: true, icon: "🏆", color: "#EF4444", createdAt: "2024-01-15", order: 3, parentCategory: "sports" },
    { id: "olympics", name: "الألعاب الأولمبية", nameEn: "Olympics", slug: "sports/olympics", articlesCount: 92, description: "أخبار الألعاب الأولمبية والبارالمبية", isActive: true, icon: "🥇", color: "#F59E0B", createdAt: "2024-01-15", order: 4, parentCategory: "sports" },
    { id: "martial-arts", name: "الفنون القتالية", nameEn: "Martial Arts", slug: "sports/martial-arts", articlesCount: 34, description: "الكاراتيه والجودو والملاكمة", isActive: true, icon: "⚡", color: "#059669", createdAt: "2024-01-15", order: 5, parentCategory: "sports" },
    { id: "volleyball", name: "الكرة الطائرة", nameEn: "Volleyball", slug: "sports/volleyball", articlesCount: 78, description: "منافسات الكرة الطائرة المحلية والدولية", isActive: true, icon: "👥", color: "#8B5CF6", createdAt: "2024-01-15", order: 6, parentCategory: "sports" },
    { id: "car-racing", name: "سباق السيارات", nameEn: "Car Racing", slug: "sports/car-racing", articlesCount: 56, description: "الفورمولا وسباقات السيارات", isActive: true, icon: "🏎️", color: "#EC4899", createdAt: "2024-01-15", order: 7, parentCategory: "sports" },
    { id: "swimming", name: "السباحة", nameEn: "Swimming", slug: "sports/swimming", articlesCount: 45, description: "منافسات السباحة والرياضات المائية", isActive: true, icon: "🌊", color: "#06B6D4", createdAt: "2024-01-15", order: 8, parentCategory: "sports" },

    // Technology subcategories - exactly as built in TechnologyColumns.tsx
    { id: "ai", name: "الذكاء الاصطناعي", nameEn: "Artificial Intelligence", slug: "technology/ai", articlesCount: 156, description: "آخر التطورات في مجال الذكاء الاصطناعي والتعلم الآلي", isActive: true, icon: "🧠", color: "#3B82F6", createdAt: "2024-01-15", order: 1, parentCategory: "technology" },
    { id: "smartphones", name: "الهواتف الذكية", nameEn: "Smartphones", slug: "technology/smartphones", articlesCount: 198, description: "أحدث إصدارات الهواتف الذكية والمراجعات التقنية", isActive: true, icon: "📱", color: "#10B981", createdAt: "2024-01-15", order: 2, parentCategory: "technology" },
    { id: "software", name: "البرمجيات", nameEn: "Software", slug: "technology/software", articlesCount: 134, description: "تطوير البرمجيات ولغات البرمجة والأدوات الحديثة", isActive: true, icon: "💻", color: "#F59E0B", createdAt: "2024-01-15", order: 3, parentCategory: "technology" },
    { id: "startups", name: "الشركات الناشئة", nameEn: "Startups", slug: "technology/startups", articlesCount: 87, description: "أخبار الشركات الناشئة والاستثمارات التقنية", isActive: true, icon: "🚀", color: "#EF4444", createdAt: "2024-01-15", order: 4, parentCategory: "technology" },
    { id: "cybersecurity", name: "الأمن السيبراني", nameEn: "Cybersecurity", slug: "technology/cybersecurity", articlesCount: 76, description: "أمان المعلومات والحماية من التهديدات الإلكترونية", isActive: true, icon: "🛡️", color: "#8B5CF6", createdAt: "2024-01-15", order: 5, parentCategory: "technology" },
    { id: "games", name: "الألعاب", nameEn: "Games", slug: "technology/games", articlesCount: 65, description: "صناعة الألعاب والرياضات الإلكترونية", isActive: true, icon: "🎮", color: "#06B6D4", createdAt: "2024-01-15", order: 6, parentCategory: "technology" },
    { id: "cloud", name: "الحوسبة السحابية", nameEn: "Cloud Computing", slug: "technology/cloud", articlesCount: 54, description: "خدمات السحابة والبنية التحتية الرقمية", isActive: true, icon: "☁️", color: "#EC4899", createdAt: "2024-01-15", order: 7, parentCategory: "technology" },
    { id: "hardware", name: "الأجهزة", nameEn: "Hardware", slug: "technology/hardware", articlesCount: 123, description: "معالجات ومكونات الحاسوب والأجهزة الإلكترونية", isActive: true, icon: "🖥️", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "technology" },

    // Entertainment subcategories - exactly as built in EntertainmentColumns.tsx
    { id: "cinema", name: "السينما", nameEn: "Cinema", slug: "entertainment/cinema", articlesCount: 189, description: "أحدث الأفلام العربية والعالمية والمراجعات السينمائية", isActive: true, icon: "🎬", color: "#EC4899", createdAt: "2024-01-15", order: 1, parentCategory: "entertainment" },
    { id: "tv-shows", name: "المسلسلات", nameEn: "TV Shows", slug: "entertainment/tv-shows", articlesCount: 145, description: "المسلسلات العربية والعالمية والدراما التلفزيونية", isActive: true, icon: "📺", color: "#8B5CF6", createdAt: "2024-01-15", order: 2, parentCategory: "entertainment" },
    { id: "music", name: "الموسيقى", nameEn: "Music", slug: "entertainment/music", articlesCount: 167, description: "الأغاني والألبومات الجديدة والحفلات الموسيقية", isActive: true, icon: "🎵", color: "#06B6D4", createdAt: "2024-01-15", order: 3, parentCategory: "entertainment" },
    { id: "celebrities", name: "المشاهير", nameEn: "Celebrities", slug: "entertainment/celebrities", articlesCount: 234, description: "أخبار المشاهير والنجوم والحياة الشخصية", isActive: true, icon: "⭐", color: "#F59E0B", createdAt: "2024-01-15", order: 4, parentCategory: "entertainment" },
    { id: "theater", name: "المسرح", nameEn: "Theater", slug: "entertainment/theater", articlesCount: 67, description: "العروض المسرحية والأعمال الدرامية", isActive: true, icon: "🎭", color: "#3B82F6", createdAt: "2024-01-15", order: 5, parentCategory: "entertainment" },
    { id: "arts", name: "الفنون", nameEn: "Arts", slug: "entertainment/arts", articlesCount: 78, description: "الفنون التشكيلية والمعارض والإبداعات الفنية", isActive: true, icon: "🎨", color: "#10B981", createdAt: "2024-01-15", order: 6, parentCategory: "entertainment" },
    { id: "festivals", name: "المهرجانات", nameEn: "Festivals", slug: "entertainment/festivals", articlesCount: 89, description: "المهرجانات الثقافية والفنية في العالم العربي", isActive: true, icon: "🎉", color: "#EF4444", createdAt: "2024-01-15", order: 7, parentCategory: "entertainment" },
    { id: "vod", name: "المشاهدة عند الطلب", nameEn: "Video on Demand", slug: "entertainment/vod", articlesCount: 112, description: "منصات البث المباشر والمحتوى الرقمي", isActive: true, icon: "▶️", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "entertainment" },

    // Science subcategories - exactly as built in ScienceColumns.tsx
    { id: "research", name: "البحث العلمي", nameEn: "Research", slug: "science/research", articlesCount: 78, description: "أحدث الأبحاث والدراسات العلمية", isActive: true, icon: "🧪", color: "#3B82F6", createdAt: "2024-01-15", order: 1, parentCategory: "science" },
    { id: "physics", name: "الفيزياء", nameEn: "Physics", slug: "science/physics", articlesCount: 92, description: "اكتشافات وتطورات في علم الفيزياء", isActive: true, icon: "⚛️", color: "#10B981", createdAt: "2024-01-15", order: 2, parentCategory: "science" },
    { id: "neuroscience", name: "علم الأعصاب", nameEn: "Neuroscience", slug: "science/neuroscience", articlesCount: 65, description: "أبحاث الدماغ والجهاز العصبي", isActive: true, icon: "🧠", color: "#F59E0B", createdAt: "2024-01-15", order: 3, parentCategory: "science" },
    { id: "astronomy", name: "علم الفلك", nameEn: "Astronomy", slug: "science/astronomy", articlesCount: 54, description: "استكشاف الكون والنجوم والكواكب", isActive: true, icon: "🔭", color: "#8B5CF6", createdAt: "2024-01-15", order: 4, parentCategory: "science" },
    { id: "environment", name: "البيئة", nameEn: "Environment", slug: "science/environment", articlesCount: 87, description: "الاستدامة وحماية البيئة", isActive: true, icon: "🌍", color: "#059669", createdAt: "2024-01-15", order: 5, parentCategory: "science" },
    { id: "chemistry", name: "الكيمياء", nameEn: "Chemistry", slug: "science/chemistry", articlesCount: 43, description: "أبحاث وتطورات في علم الكيمياء", isActive: true, icon: "🔬", color: "#EC4899", createdAt: "2024-01-15", order: 6, parentCategory: "science" },
    { id: "quantum", name: "الفيزياء الكمية", nameEn: "Quantum Physics", slug: "science/quantum", articlesCount: 56, description: "عالم الكم والتقنيات الكمية", isActive: true, icon: "⚡", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "science" },
    { id: "funding", name: "التمويل العلمي", nameEn: "Science Funding", slug: "science/funding", articlesCount: 67, description: "استثمارات ومنح البحث العلمي", isActive: true, icon: "💰", color: "#EF4444", createdAt: "2024-01-15", order: 8, parentCategory: "science" },

    // Health subcategories - exactly as built in HealthColumns.tsx
    { id: "nutrition", name: "التغذية", nameEn: "Nutrition", slug: "health/nutrition", articlesCount: 89, description: "نصائح غذائية وأنظمة صحية", isActive: true, icon: "🍎", color: "#10B981", createdAt: "2024-01-15", order: 1, parentCategory: "health" },
    { id: "fitness", name: "اللياقة البدنية", nameEn: "Fitness", slug: "health/fitness", articlesCount: 67, description: "تمارين رياضية ونصائح لياقة", isActive: true, icon: "🏋️", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "health" },
    { id: "psychology", name: "علم النفس", nameEn: "Psychology", slug: "health/psychology", articlesCount: 45, description: "صحة نفسية ونصائح معنوية", isActive: true, icon: "🧠", color: "#8B5CF6", createdAt: "2024-01-15", order: 3, parentCategory: "health" },
    { id: "mothers", name: "صحة الأمهات", nameEn: "Mothers Health", slug: "health/mothers", articlesCount: 78, description: "نصائح للحوامل والأمهات الجدد", isActive: true, icon: "🤱", color: "#EC4899", createdAt: "2024-01-15", order: 4, parentCategory: "health" },
    { id: "medicine", name: "الطب", nameEn: "Medicine", slug: "health/medicine", articlesCount: 156, description: "تطورات طبية وعلاجات حديثة", isActive: true, icon: "💊", color: "#EF4444", createdAt: "2024-01-15", order: 5, parentCategory: "health" },
    { id: "diseases", name: "الأمراض", nameEn: "Diseases", slug: "health/diseases", articlesCount: 54, description: "معلومات طبية حول الأمراض", isActive: true, icon: "📊", color: "#06B6D4", createdAt: "2024-01-15", order: 6, parentCategory: "health" },
    { id: "nutrition2", name: "علم التغذية", nameEn: "Nutrition Science", slug: "health/nutrition-science", articlesCount: 98, description: "دراسات وأبحاث تغذوية", isActive: true, icon: "🍽️", color: "#3B82F6", createdAt: "2024-01-15", order: 7, parentCategory: "health" },
    { id: "firstaid", name: "الإسعافات الأولية", nameEn: "First Aid", slug: "health/firstaid", articlesCount: 76, description: "دليل الطوارئ والإسعافات", isActive: true, icon: "❤️", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "health" },

    // Culture subcategories
    { id: "literature", name: "الأدب", nameEn: "Literature", slug: "culture/literature", articlesCount: 123, description: "الأدب العربي والعالمي", isActive: true, icon: "📚", color: "#8B5CF6", createdAt: "2024-01-15", order: 1, parentCategory: "culture" },
    { id: "arts", name: "الفنون", nameEn: "Arts", slug: "culture/arts", articlesCount: 98, description: "الفنون التشكيلية والإبداعية", isActive: true, icon: "🎨", color: "#EC4899", createdAt: "2024-01-15", order: 2, parentCategory: "culture" },
    { id: "heritage", name: "التراث", nameEn: "Heritage", slug: "culture/heritage", articlesCount: 76, description: "التراث العربي والثقافة الشعبية", isActive: true, icon: "🏛️", color: "#F59E0B", createdAt: "2024-01-15", order: 3, parentCategory: "culture" },
    { id: "photography", name: "التصوير", nameEn: "Photography", slug: "culture/photography", articlesCount: 54, description: "فن التصوير والمعارض الفوتوغرافية", isActive: true, icon: "📸", color: "#06B6D4", createdAt: "2024-01-15", order: 4, parentCategory: "culture" },
    { id: "calligraphy", name: "الخط العربي", nameEn: "Arabic Calligraphy", slug: "culture/calligraphy", articlesCount: 43, description: "فن الخط العربي والزخرفة الإسلامية", isActive: true, icon: "✍️", color: "#3B82F6", createdAt: "2024-01-15", order: 5, parentCategory: "culture" },
    { id: "poetry", name: "الشعر", nameEn: "Poetry", slug: "culture/poetry", articlesCount: 87, description: "الشعر العربي الكلاسيكي والحديث", isActive: true, icon: "📝", color: "#10B981", createdAt: "2024-01-15", order: 6, parentCategory: "culture" },
    { id: "folklore", name: "الفولكلور", nameEn: "Folklore", slug: "culture/folklore", articlesCount: 65, description: "التراث الشعبي والقصص التراثية", isActive: true, icon: "🎪", color: "#EF4444", createdAt: "2024-01-15", order: 7, parentCategory: "culture" },
    { id: "museums", name: "المتاحف", nameEn: "Museums", slug: "culture/museums", articlesCount: 78, description: "المتاحف والمعارض الثقافية", isActive: true, icon: "🏛️", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "culture" },

    // Religion subcategories  
    { id: "quran", name: "القرآن الكريم", nameEn: "Quran", slug: "religion/quran", articlesCount: 134, description: "تفسير القرآن والتلاوات", isActive: true, icon: "📖", color: "#059669", createdAt: "2024-01-15", order: 1, parentCategory: "religion" },
    { id: "hadith", name: "الحديث الشريف", nameEn: "Hadith", slug: "religion/hadith", articlesCount: 87, description: "الأحاديث النبوية الشريفة", isActive: true, icon: "📜", color: "#10B981", createdAt: "2024-01-15", order: 2, parentCategory: "religion" },
    { id: "fiqh", name: "الفقه", nameEn: "Islamic Jurisprudence", slug: "religion/fiqh", articlesCount: 65, description: "أحكام الفقه والفتاوى", isActive: true, icon: "⚖️", color: "#F59E0B", createdAt: "2024-01-15", order: 3, parentCategory: "religion" },
    { id: "islamic-history", name: "التاريخ الإسلامي", nameEn: "Islamic History", slug: "religion/islamic-history", articlesCount: 43, description: "التاريخ الإسلامي والسيرة النبوية", isActive: true, icon: "🕌", color: "#8B5CF6", createdAt: "2024-01-15", order: 4, parentCategory: "religion" },
    { id: "prayers", name: "الصلاة", nameEn: "Prayers", slug: "religion/prayers", articlesCount: 98, description: "أحكام الصلاة والعبادات", isActive: true, icon: "🤲", color: "#3B82F6", createdAt: "2024-01-15", order: 5, parentCategory: "religion" },
    { id: "pilgrimage", name: "الحج والعمرة", nameEn: "Hajj & Umrah", slug: "religion/pilgrimage", articlesCount: 76, description: "أخبار الحج والعمرة والمناسك", isActive: true, icon: "🕋", color: "#EC4899", createdAt: "2024-01-15", order: 6, parentCategory: "religion" },
    { id: "ramadan", name: "رمضان", nameEn: "Ramadan", slug: "religion/ramadan", articlesCount: 112, description: "شهر رمضان والصيام والعبادة", isActive: true, icon: "🌙", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "religion" },
    { id: "islamic-ethics", name: "الأخلاق الإسلامية", nameEn: "Islamic Ethics", slug: "religion/islamic-ethics", articlesCount: 54, description: "القيم والأخلاق في الإسلام", isActive: true, icon: "💝", color: "#EF4444", createdAt: "2024-01-15", order: 8, parentCategory: "religion" },

    // News/Home page subcategories
    { id: "breaking-news", name: "أخبار عاجلة", nameEn: "Breaking News", slug: "news/breaking", articlesCount: 245, description: "الأخبار العاجلة والمستجدات اليومية", isActive: true, icon: "⚡", color: "#EF4444", createdAt: "2024-01-15", order: 1, parentCategory: "news" },
    { id: "politics", name: "السياسة", nameEn: "Politics", slug: "news/politics", articlesCount: 189, description: "الأخبار السياسية والدبلوماسية", isActive: true, icon: "🏛️", color: "#3B82F6", createdAt: "2024-01-15", order: 2, parentCategory: "news" },
    { id: "world-news", name: "أخبار العالم", nameEn: "World News", slug: "news/world", articlesCount: 156, description: "الأخبار العالمية والدولية", isActive: true, icon: "🌍", color: "#10B981", createdAt: "2024-01-15", order: 3, parentCategory: "news" },
    { id: "local-news", name: "أخبار محلية", nameEn: "Local News", slug: "news/local", articlesCount: 134, description: "الأخبار المحلية والإقليمية", isActive: true, icon: "🏠", color: "#F59E0B", createdAt: "2024-01-15", order: 4, parentCategory: "news" },
    { id: "investigations", name: "تحقيقات", nameEn: "Investigations", slug: "news/investigations", articlesCount: 87, description: "التحقيقات الصحفية والتقارير المعمقة", isActive: true, icon: "🔍", color: "#8B5CF6", createdAt: "2024-01-15", order: 5, parentCategory: "news" },
    { id: "weather", name: "الطقس", nameEn: "Weather", slug: "news/weather", articlesCount: 76, description: "أحوال الطقس والتوقعات المناخية", isActive: true, icon: "🌤️", color: "#06B6D4", createdAt: "2024-01-15", order: 6, parentCategory: "news" },
    { id: "accidents", name: "الحوادث", nameEn: "Accidents", slug: "news/accidents", articlesCount: 98, description: "الحوادث والطوارئ والأزمات", isActive: true, icon: "🚨", color: "#EC4899", createdAt: "2024-01-15", order: 7, parentCategory: "news" },
    { id: "social", name: "اجتماعي", nameEn: "Social", slug: "news/social", articlesCount: 112, description: "الأخبار الاجتماعية والمجتمعية", isActive: true, icon: "👥", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "news" },

    // All 22 Arab Countries - 8 categories each 
    // Saudi Arabia
    { id: "saudi-politics", name: "السياسة", nameEn: "Politics", slug: "countries/saudi-arabia/politics", articlesCount: 134, description: "الأخبار السياسية في المملكة العربية السعودية", isActive: true, icon: "🏛️", color: "#059669", createdAt: "2024-01-15", order: 1, parentCategory: "saudi-arabia" },
    { id: "saudi-economy", name: "الاقتصاد", nameEn: "Economy", slug: "countries/saudi-arabia/economy", articlesCount: 189, description: "الأخبار الاقتصادية والتجارية في السعودية", isActive: true, icon: "💰", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "saudi-arabia" },
    { id: "saudi-society", name: "المجتمع", nameEn: "Society", slug: "countries/saudi-arabia/society", articlesCount: 156, description: "الأخبار الاجتماعية والثقافية في السعودية", isActive: true, icon: "👥", color: "#8B5CF6", createdAt: "2024-01-15", order: 3, parentCategory: "saudi-arabia" },
    { id: "saudi-sports", name: "الرياضة", nameEn: "Sports", slug: "countries/saudi-arabia/sports", articlesCount: 98, description: "الأخبار الرياضية والبطولات السعودية", isActive: true, icon: "⚽", color: "#10B981", createdAt: "2024-01-15", order: 4, parentCategory: "saudi-arabia" },
    { id: "saudi-technology", name: "التكنولوجيا", nameEn: "Technology", slug: "countries/saudi-arabia/technology", articlesCount: 76, description: "التطورات التقنية والرقمية في السعودية", isActive: true, icon: "💻", color: "#3B82F6", createdAt: "2024-01-15", order: 5, parentCategory: "saudi-arabia" },
    { id: "saudi-health", name: "الصحة", nameEn: "Health", slug: "countries/saudi-arabia/health", articlesCount: 87, description: "أخبار الصحة والرعاية الطبية في السعودية", isActive: true, icon: "🏥", color: "#EF4444", createdAt: "2024-01-15", order: 6, parentCategory: "saudi-arabia" },
    { id: "saudi-education", name: "التعليم", nameEn: "Education", slug: "countries/saudi-arabia/education", articlesCount: 112, description: "أخبار التعليم والجامعات السعودية", isActive: true, icon: "🎓", color: "#EC4899", createdAt: "2024-01-15", order: 7, parentCategory: "saudi-arabia" },
    { id: "saudi-tourism", name: "السياحة", nameEn: "Tourism", slug: "countries/saudi-arabia/tourism", articlesCount: 65, description: "السياحة والآثار والمواقع التراثية", isActive: true, icon: "🏰", color: "#06B6D4", createdAt: "2024-01-15", order: 8, parentCategory: "saudi-arabia" },

    // UAE
    { id: "uae-politics", name: "السياسة", nameEn: "Politics", slug: "countries/uae/politics", articlesCount: 98, description: "الأخبار السياسية في دولة الإمارات العربية المتحدة", isActive: true, icon: "🏛️", color: "#3B82F6", createdAt: "2024-01-15", order: 1, parentCategory: "uae" },
    { id: "uae-economy", name: "الاقتصاد", nameEn: "Economy", slug: "countries/uae/economy", articlesCount: 145, description: "الأخبار الاقتصادية والتجارية في الإمارات", isActive: true, icon: "💰", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "uae" },
    { id: "uae-society", name: "المجتمع", nameEn: "Society", slug: "countries/uae/society", articlesCount: 87, description: "الأخبار الاجتماعية والثقافية في الإمارات", isActive: true, icon: "👥", color: "#10B981", createdAt: "2024-01-15", order: 3, parentCategory: "uae" },
    { id: "uae-sports", name: "الرياضة", nameEn: "Sports", slug: "countries/uae/sports", articlesCount: 112, description: "الأخبار الرياضية والبطولات الإماراتية", isActive: true, icon: "⚽", color: "#8B5CF6", createdAt: "2024-01-15", order: 4, parentCategory: "uae" },
    { id: "uae-technology", name: "التكنولوجيا", nameEn: "Technology", slug: "countries/uae/technology", articlesCount: 134, description: "التطورات التقنية والرقمية في الإمارات", isActive: true, icon: "💻", color: "#EF4444", createdAt: "2024-01-15", order: 5, parentCategory: "uae" },
    { id: "uae-health", name: "الصحة", nameEn: "Health", slug: "countries/uae/health", articlesCount: 76, description: "أخبار الصحة والرعاية الطبية في الإمارات", isActive: true, icon: "🏥", color: "#EC4899", createdAt: "2024-01-15", order: 6, parentCategory: "uae" },
    { id: "uae-education", name: "التعليم", nameEn: "Education", slug: "countries/uae/education", articlesCount: 89, description: "أخبار التعليم والجامعات الإماراتية", isActive: true, icon: "🎓", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "uae" },
    { id: "uae-tourism", name: "السياحة", nameEn: "Tourism", slug: "countries/uae/tourism", articlesCount: 156, description: "السياحة والمعالم السياحية في الإمارات", isActive: true, icon: "🏰", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "uae" },

    // Egypt
    { id: "egypt-politics", name: "السياسة", nameEn: "Politics", slug: "countries/egypt/politics", articlesCount: 167, description: "الأخبار السياسية في جمهورية مصر العربية", isActive: true, icon: "🏛️", color: "#EF4444", createdAt: "2024-01-15", order: 1, parentCategory: "egypt" },
    { id: "egypt-economy", name: "الاقتصاد", nameEn: "Economy", slug: "countries/egypt/economy", articlesCount: 123, description: "الأخبار الاقتصادية والتجارية في مصر", isActive: true, icon: "💰", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "egypt" },
    { id: "egypt-society", name: "المجتمع", nameEn: "Society", slug: "countries/egypt/society", articlesCount: 198, description: "الأخبار الاجتماعية والثقافية في مصر", isActive: true, icon: "👥", color: "#8B5CF6", createdAt: "2024-01-15", order: 3, parentCategory: "egypt" },
    { id: "egypt-sports", name: "الرياضة", nameEn: "Sports", slug: "countries/egypt/sports", articlesCount: 145, description: "الأخبار الرياضية والبطولات المصرية", isActive: true, icon: "⚽", color: "#10B981", createdAt: "2024-01-15", order: 4, parentCategory: "egypt" },
    { id: "egypt-technology", name: "التكنولوجيا", nameEn: "Technology", slug: "countries/egypt/technology", articlesCount: 87, description: "التطورات التقنية والرقمية في مصر", isActive: true, icon: "💻", color: "#3B82F6", createdAt: "2024-01-15", order: 5, parentCategory: "egypt" },
    { id: "egypt-health", name: "الصحة", nameEn: "Health", slug: "countries/egypt/health", articlesCount: 112, description: "أخبار الصحة والرعاية الطبية في مصر", isActive: true, icon: "🏥", color: "#EC4899", createdAt: "2024-01-15", order: 6, parentCategory: "egypt" },
    { id: "egypt-education", name: "التعليم", nameEn: "Education", slug: "countries/egypt/education", articlesCount: 134, description: "أخبار التعليم والجامعات المصرية", isActive: true, icon: "🎓", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "egypt" },
    { id: "egypt-tourism", name: "السياحة", nameEn: "Tourism", slug: "countries/egypt/tourism", articlesCount: 189, description: "السياحة والآثار الفرعونية في مصر", isActive: true, icon: "🏰", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "egypt" },

    // Qatar
    { id: "qatar-politics", name: "السياسة", nameEn: "Politics", slug: "countries/qatar/politics", articlesCount: 89, description: "الأخبار السياسية في دولة قطر", isActive: true, icon: "🏛️", color: "#8B5CF6", createdAt: "2024-01-15", order: 1, parentCategory: "qatar" },
    { id: "qatar-economy", name: "الاقتصاد", nameEn: "Economy", slug: "countries/qatar/economy", articlesCount: 156, description: "الأخبار الاقتصادية والتجارية في قطر", isActive: true, icon: "💰", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "qatar" },
    { id: "qatar-society", name: "المجتمع", nameEn: "Society", slug: "countries/qatar/society", articlesCount: 76, description: "الأخبار الاجتماعية والثقافية في قطر", isActive: true, icon: "👥", color: "#10B981", createdAt: "2024-01-15", order: 3, parentCategory: "qatar" },
    { id: "qatar-sports", name: "الرياضة", nameEn: "Sports", slug: "countries/qatar/sports", articlesCount: 167, description: "الأخبار الرياضية وكأس العالم في قطر", isActive: true, icon: "⚽", color: "#EF4444", createdAt: "2024-01-15", order: 4, parentCategory: "qatar" },
    { id: "qatar-technology", name: "التكنولوجيا", nameEn: "Technology", slug: "countries/qatar/technology", articlesCount: 98, description: "التطورات التقنية والرقمية في قطر", isActive: true, icon: "💻", color: "#3B82F6", createdAt: "2024-01-15", order: 5, parentCategory: "qatar" },
    { id: "qatar-health", name: "الصحة", nameEn: "Health", slug: "countries/qatar/health", articlesCount: 112, description: "أخبار الصحة والرعاية الطبية في قطر", isActive: true, icon: "🏥", color: "#EC4899", createdAt: "2024-01-15", order: 6, parentCategory: "qatar" },
    { id: "qatar-education", name: "التعليم", nameEn: "Education", slug: "countries/qatar/education", articlesCount: 123, description: "أخبار التعليم والجامعات القطرية", isActive: true, icon: "🎓", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "qatar" },
    { id: "qatar-tourism", name: "السياحة", nameEn: "Tourism", slug: "countries/qatar/tourism", articlesCount: 87, description: "السياحة والمعالم السياحية في قطر", isActive: true, icon: "🏰", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "qatar" },

    // Kuwait
    { id: "kuwait-politics", name: "السياسة", nameEn: "Politics", slug: "countries/kuwait/politics", articlesCount: 112, description: "الأخبار السياسية في دولة الكويت", isActive: true, icon: "🏛️", color: "#10B981", createdAt: "2024-01-15", order: 1, parentCategory: "kuwait" },
    { id: "kuwait-economy", name: "الاقتصاد", nameEn: "Economy", slug: "countries/kuwait/economy", articlesCount: 134, description: "الأخبار الاقتصادية والتجارية في الكويت", isActive: true, icon: "💰", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "kuwait" },
    { id: "kuwait-society", name: "المجتمع", nameEn: "Society", slug: "countries/kuwait/society", articlesCount: 89, description: "الأخبار الاجتماعية والثقافية في الكويت", isActive: true, icon: "👥", color: "#8B5CF6", createdAt: "2024-01-15", order: 3, parentCategory: "kuwait" },
    { id: "kuwait-sports", name: "الرياضة", nameEn: "Sports", slug: "countries/kuwait/sports", articlesCount: 76, description: "الأخبار الرياضية والبطولات الكويتية", isActive: true, icon: "⚽", color: "#EF4444", createdAt: "2024-01-15", order: 4, parentCategory: "kuwait" },
    { id: "kuwait-technology", name: "التكنولوجيا", nameEn: "Technology", slug: "countries/kuwait/technology", articlesCount: 98, description: "التطورات التقنية والرقمية في الكويت", isActive: true, icon: "💻", color: "#3B82F6", createdAt: "2024-01-15", order: 5, parentCategory: "kuwait" },
    { id: "kuwait-health", name: "الصحة", nameEn: "Health", slug: "countries/kuwait/health", articlesCount: 123, description: "أخبار الصحة والرعاية الطبية في الكويت", isActive: true, icon: "🏥", color: "#EC4899", createdAt: "2024-01-15", order: 6, parentCategory: "kuwait" },
    { id: "kuwait-education", name: "التعليم", nameEn: "Education", slug: "countries/kuwait/education", articlesCount: 87, description: "أخبار التعليم والجامعات الكويتية", isActive: true, icon: "🎓", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "kuwait" },
    { id: "kuwait-tourism", name: "السياحة", nameEn: "Tourism", slug: "countries/kuwait/tourism", articlesCount: 65, description: "السياحة والمعالم التاريخية في الكويت", isActive: true, icon: "🏰", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "kuwait" },

    // Bahrain
    { id: "bahrain-politics", name: "السياسة", nameEn: "Politics", slug: "countries/bahrain/politics", articlesCount: 87, description: "الأخبار السياسية في مملكة البحرين", isActive: true, icon: "🏛️", color: "#EC4899", createdAt: "2024-01-15", order: 1, parentCategory: "bahrain" },
    { id: "bahrain-economy", name: "الاقتصاد", nameEn: "Economy", slug: "countries/bahrain/economy", articlesCount: 112, description: "الأخبار الاقتصادية والمصرفية في البحرين", isActive: true, icon: "💰", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "bahrain" },
    { id: "bahrain-society", name: "المجتمع", nameEn: "Society", slug: "countries/bahrain/society", articlesCount: 76, description: "الأخبار الاجتماعية والثقافية في البحرين", isActive: true, icon: "👥", color: "#8B5CF6", createdAt: "2024-01-15", order: 3, parentCategory: "bahrain" },
    { id: "bahrain-sports", name: "الرياضة", nameEn: "Sports", slug: "countries/bahrain/sports", articlesCount: 98, description: "الأخبار الرياضية وسباق الفورمولا ون في البحرين", isActive: true, icon: "⚽", color: "#10B981", createdAt: "2024-01-15", order: 4, parentCategory: "bahrain" },
    { id: "bahrain-technology", name: "التكنولوجيا", nameEn: "Technology", slug: "countries/bahrain/technology", articlesCount: 89, description: "التطورات التقنية والرقمية في البحرين", isActive: true, icon: "💻", color: "#3B82F6", createdAt: "2024-01-15", order: 5, parentCategory: "bahrain" },
    { id: "bahrain-health", name: "الصحة", nameEn: "Health", slug: "countries/bahrain/health", articlesCount: 65, description: "أخبار الصحة والرعاية الطبية في البحرين", isActive: true, icon: "🏥", color: "#EF4444", createdAt: "2024-01-15", order: 6, parentCategory: "bahrain" },
    { id: "bahrain-education", name: "التعليم", nameEn: "Education", slug: "countries/bahrain/education", articlesCount: 123, description: "أخبار التعليم والجامعات البحرينية", isActive: true, icon: "🎓", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "bahrain" },
    { id: "bahrain-tourism", name: "السياحة", nameEn: "Tourism", slug: "countries/bahrain/tourism", articlesCount: 87, description: "السياحة والآثار التاريخية في البحرين", isActive: true, icon: "🏰", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "bahrain" },

    // Oman
    { id: "oman-politics", name: "السياسة", nameEn: "Politics", slug: "countries/oman/politics", articlesCount: 98, description: "الأخبار السياسية في سلطنة عُمان", isActive: true, icon: "🏛️", color: "#8B5CF6", createdAt: "2024-01-15", order: 1, parentCategory: "oman" },
    { id: "oman-economy", name: "الاقتصاد", nameEn: "Economy", slug: "countries/oman/economy", articlesCount: 123, description: "الأخبار الاقتصادية والتجارية في عُمان", isActive: true, icon: "💰", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "oman" },
    { id: "oman-society", name: "المجتمع", nameEn: "Society", slug: "countries/oman/society", articlesCount: 87, description: "الأخبار الاجتماعية والثقافية في عُمان", isActive: true, icon: "👥", color: "#10B981", createdAt: "2024-01-15", order: 3, parentCategory: "oman" },
    { id: "oman-sports", name: "الرياضة", nameEn: "Sports", slug: "countries/oman/sports", articlesCount: 76, description: "الأخبار الرياضية والبطولات العُمانية", isActive: true, icon: "⚽", color: "#EF4444", createdAt: "2024-01-15", order: 4, parentCategory: "oman" },
    { id: "oman-technology", name: "التكنولوجيا", nameEn: "Technology", slug: "countries/oman/technology", articlesCount: 65, description: "التطورات التقنية والرقمية في عُمان", isActive: true, icon: "💻", color: "#3B82F6", createdAt: "2024-01-15", order: 5, parentCategory: "oman" },
    { id: "oman-health", name: "الصحة", nameEn: "Health", slug: "countries/oman/health", articlesCount: 89, description: "أخبار الصحة والرعاية الطبية في عُمان", isActive: true, icon: "🏥", color: "#EC4899", createdAt: "2024-01-15", order: 6, parentCategory: "oman" },
    { id: "oman-education", name: "التعليم", nameEn: "Education", slug: "countries/oman/education", articlesCount: 112, description: "أخبار التعليم والجامعات العُمانية", isActive: true, icon: "🎓", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "oman" },
    { id: "oman-tourism", name: "السياحة", nameEn: "Tourism", slug: "countries/oman/tourism", articlesCount: 134, description: "السياحة والطبيعة الخلابة في عُمان", isActive: true, icon: "🏰", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "oman" },

    // Jordan
    { id: "jordan-politics", name: "السياسة", nameEn: "Politics", slug: "countries/jordan/politics", articlesCount: 123, description: "الأخبار السياسية في المملكة الأردنية الهاشمية", isActive: true, icon: "🏛️", color: "#3B82F6", createdAt: "2024-01-15", order: 1, parentCategory: "jordan" },
    { id: "jordan-economy", name: "الاقتصاد", nameEn: "Economy", slug: "countries/jordan/economy", articlesCount: 89, description: "الأخبار الاقتصادية والتجارية في الأردن", isActive: true, icon: "💰", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "jordan" },
    { id: "jordan-society", name: "المجتمع", nameEn: "Society", slug: "countries/jordan/society", articlesCount: 156, description: "الأخبار الاجتماعية والثقافية في الأردن", isActive: true, icon: "👥", color: "#8B5CF6", createdAt: "2024-01-15", order: 3, parentCategory: "jordan" },
    { id: "jordan-sports", name: "الرياضة", nameEn: "Sports", slug: "countries/jordan/sports", articlesCount: 76, description: "الأخبار الرياضية والبطولات الأردنية", isActive: true, icon: "⚽", color: "#10B981", createdAt: "2024-01-15", order: 4, parentCategory: "jordan" },
    { id: "jordan-technology", name: "التكنولوجيا", nameEn: "Technology", slug: "countries/jordan/technology", articlesCount: 98, description: "التطورات التقنية والرقمية في الأردن", isActive: true, icon: "💻", color: "#EF4444", createdAt: "2024-01-15", order: 5, parentCategory: "jordan" },
    { id: "jordan-health", name: "الصحة", nameEn: "Health", slug: "countries/jordan/health", articlesCount: 67, description: "أخبار الصحة والرعاية الطبية في الأردن", isActive: true, icon: "🏥", color: "#EC4899", createdAt: "2024-01-15", order: 6, parentCategory: "jordan" },
    { id: "jordan-education", name: "التعليم", nameEn: "Education", slug: "countries/jordan/education", articlesCount: 112, description: "أخبار التعليم والجامعات الأردنية", isActive: true, icon: "🎓", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "jordan" },
    { id: "jordan-tourism", name: "السياحة", nameEn: "Tourism", slug: "countries/jordan/tourism", articlesCount: 189, description: "السياحة والآثار في البتراء والأردن", isActive: true, icon: "🏰", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "jordan" },

    // Lebanon
    { id: "lebanon-politics", name: "السياسة", nameEn: "Politics", slug: "countries/lebanon/politics", articlesCount: 167, description: "الأخبار السياسية في الجمهورية اللبنانية", isActive: true, icon: "🏛️", color: "#EF4444", createdAt: "2024-01-15", order: 1, parentCategory: "lebanon" },
    { id: "lebanon-economy", name: "الاقتصاد", nameEn: "Economy", slug: "countries/lebanon/economy", articlesCount: 134, description: "الأخبار الاقتصادية والمصرفية في لبنان", isActive: true, icon: "💰", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "lebanon" },
    { id: "lebanon-society", name: "المجتمع", nameEn: "Society", slug: "countries/lebanon/society", articlesCount: 98, description: "الأخبار الاجتماعية والثقافية في لبنان", isActive: true, icon: "👥", color: "#8B5CF6", createdAt: "2024-01-15", order: 3, parentCategory: "lebanon" },
    { id: "lebanon-sports", name: "الرياضة", nameEn: "Sports", slug: "countries/lebanon/sports", articlesCount: 87, description: "الأخبار الرياضية والبطولات اللبنانية", isActive: true, icon: "⚽", color: "#10B981", createdAt: "2024-01-15", order: 4, parentCategory: "lebanon" },
    { id: "lebanon-technology", name: "التكنولوجيا", nameEn: "Technology", slug: "countries/lebanon/technology", articlesCount: 76, description: "التطورات التقنية والرقمية في لبنان", isActive: true, icon: "💻", color: "#3B82F6", createdAt: "2024-01-15", order: 5, parentCategory: "lebanon" },
    { id: "lebanon-health", name: "الصحة", nameEn: "Health", slug: "countries/lebanon/health", articlesCount: 112, description: "أخبار الصحة والرعاية الطبية في لبنان", isActive: true, icon: "🏥", color: "#EC4899", createdAt: "2024-01-15", order: 6, parentCategory: "lebanon" },
    { id: "lebanon-education", name: "التعليم", nameEn: "Education", slug: "countries/lebanon/education", articlesCount: 89, description: "أخبار التعليم والجامعات اللبنانية", isActive: true, icon: "🎓", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "lebanon" },
    { id: "lebanon-tourism", name: "السياحة", nameEn: "Tourism", slug: "countries/lebanon/tourism", articlesCount: 123, description: "السياحة والمعالم التاريخية في لبنان", isActive: true, icon: "🏰", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "lebanon" },

    // Syria
    { id: "syria-politics", name: "السياسة", nameEn: "Politics", slug: "countries/syria/politics", articlesCount: 145, description: "الأخبار السياسية في الجمهورية العربية السورية", isActive: true, icon: "🏛️", color: "#8B5CF6", createdAt: "2024-01-15", order: 1, parentCategory: "syria" },
    { id: "syria-economy", name: "الاقتصاد", nameEn: "Economy", slug: "countries/syria/economy", articlesCount: 78, description: "الأخبار الاقتصادية والتجارية في سوريا", isActive: true, icon: "💰", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "syria" },
    { id: "syria-society", name: "المجتمع", nameEn: "Society", slug: "countries/syria/society", articlesCount: 156, description: "الأخبار الاجتماعية والثقافية في سوريا", isActive: true, icon: "👥", color: "#10B981", createdAt: "2024-01-15", order: 3, parentCategory: "syria" },
    { id: "syria-sports", name: "الرياضة", nameEn: "Sports", slug: "countries/syria/sports", articlesCount: 67, description: "الأخبار الرياضية والبطولات السورية", isActive: true, icon: "⚽", color: "#EF4444", createdAt: "2024-01-15", order: 4, parentCategory: "syria" },
    { id: "syria-technology", name: "التكنولوجيا", nameEn: "Technology", slug: "countries/syria/technology", articlesCount: 89, description: "التطورات التقنية والرقمية في سوريا", isActive: true, icon: "💻", color: "#3B82F6", createdAt: "2024-01-15", order: 5, parentCategory: "syria" },
    { id: "syria-health", name: "الصحة", nameEn: "Health", slug: "countries/syria/health", articlesCount: 98, description: "أخبار الصحة والرعاية الطبية في سوريا", isActive: true, icon: "🏥", color: "#EC4899", createdAt: "2024-01-15", order: 6, parentCategory: "syria" },
    { id: "syria-education", name: "التعليم", nameEn: "Education", slug: "countries/syria/education", articlesCount: 112, description: "أخبار التعليم والجامعات السورية", isActive: true, icon: "🎓", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "syria" },
    { id: "syria-tourism", name: "السياحة", nameEn: "Tourism", slug: "countries/syria/tourism", articlesCount: 134, description: "السياحة والآثار التاريخية في سوريا", isActive: true, icon: "🏰", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "syria" },

    // Palestine
    { id: "palestine-politics", name: "السياسة", nameEn: "Politics", slug: "countries/palestine/politics", articlesCount: 189, description: "الأخبار السياسية في دولة فلسطين", isActive: true, icon: "🏛️", color: "#EF4444", createdAt: "2024-01-15", order: 1, parentCategory: "palestine" },
    { id: "palestine-economy", name: "الاقتصاد", nameEn: "Economy", slug: "countries/palestine/economy", articlesCount: 87, description: "الأخبار الاقتصادية والتجارية في فلسطين", isActive: true, icon: "💰", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "palestine" },
    { id: "palestine-society", name: "المجتمع", nameEn: "Society", slug: "countries/palestine/society", articlesCount: 156, description: "الأخبار الاجتماعية والثقافية في فلسطين", isActive: true, icon: "👥", color: "#8B5CF6", createdAt: "2024-01-15", order: 3, parentCategory: "palestine" },
    { id: "palestine-sports", name: "الرياضة", nameEn: "Sports", slug: "countries/palestine/sports", articlesCount: 76, description: "الأخبار الرياضية والبطولات الفلسطينية", isActive: true, icon: "⚽", color: "#10B981", createdAt: "2024-01-15", order: 4, parentCategory: "palestine" },
    { id: "palestine-technology", name: "التكنولوجيا", nameEn: "Technology", slug: "countries/palestine/technology", articlesCount: 98, description: "التطورات التقنية والرقمية في فلسطين", isActive: true, icon: "💻", color: "#3B82F6", createdAt: "2024-01-15", order: 5, parentCategory: "palestine" },
    { id: "palestine-health", name: "الصحة", nameEn: "Health", slug: "countries/palestine/health", articlesCount: 123, description: "أخبار الصحة والرعاية الطبية في فلسطين", isActive: true, icon: "🏥", color: "#EC4899", createdAt: "2024-01-15", order: 6, parentCategory: "palestine" },
    { id: "palestine-education", name: "التعليم", nameEn: "Education", slug: "countries/palestine/education", articlesCount: 112, description: "أخبار التعليم والجامعات الفلسطينية", isActive: true, icon: "🎓", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "palestine" },
    { id: "palestine-tourism", name: "السياحة", nameEn: "Tourism", slug: "countries/palestine/tourism", articlesCount: 145, description: "السياحة والمقدسات في فلسطين", isActive: true, icon: "🏰", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "palestine" },

    // Iraq
    { id: "iraq-politics", name: "السياسة", nameEn: "Politics", slug: "countries/iraq/politics", articlesCount: 167, description: "الأخبار السياسية في جمهورية العراق", isActive: true, icon: "🏛️", color: "#3B82F6", createdAt: "2024-01-15", order: 1, parentCategory: "iraq" },
    { id: "iraq-economy", name: "الاقتصاد", nameEn: "Economy", slug: "countries/iraq/economy", articlesCount: 134, description: "الأخبار الاقتصادية والنفطية في العراق", isActive: true, icon: "💰", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "iraq" },
    { id: "iraq-society", name: "المجتمع", nameEn: "Society", slug: "countries/iraq/society", articlesCount: 98, description: "الأخبار الاجتماعية والثقافية في العراق", isActive: true, icon: "👥", color: "#8B5CF6", createdAt: "2024-01-15", order: 3, parentCategory: "iraq" },
    { id: "iraq-sports", name: "الرياضة", nameEn: "Sports", slug: "countries/iraq/sports", articlesCount: 89, description: "الأخبار الرياضية والبطولات العراقية", isActive: true, icon: "⚽", color: "#10B981", createdAt: "2024-01-15", order: 4, parentCategory: "iraq" },
    { id: "iraq-technology", name: "التكنولوجيا", nameEn: "Technology", slug: "countries/iraq/technology", articlesCount: 76, description: "التطورات التقنية والرقمية في العراق", isActive: true, icon: "💻", color: "#EF4444", createdAt: "2024-01-15", order: 5, parentCategory: "iraq" },
    { id: "iraq-health", name: "الصحة", nameEn: "Health", slug: "countries/iraq/health", articlesCount: 112, description: "أخبار الصحة والرعاية الطبية في العراق", isActive: true, icon: "🏥", color: "#EC4899", createdAt: "2024-01-15", order: 6, parentCategory: "iraq" },
    { id: "iraq-education", name: "التعليم", nameEn: "Education", slug: "countries/iraq/education", articlesCount: 87, description: "أخبار التعليم والجامعات العراقية", isActive: true, icon: "🎓", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "iraq" },
    { id: "iraq-tourism", name: "السياحة", nameEn: "Tourism", slug: "countries/iraq/tourism", articlesCount: 156, description: "السياحة والآثار الحضارية في العراق", isActive: true, icon: "🏰", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "iraq" },

    // Libya
    { id: "libya-politics", name: "السياسة", nameEn: "Politics", slug: "countries/libya/politics", articlesCount: 145, description: "الأخبار السياسية في دولة ليبيا", isActive: true, icon: "🏛️", color: "#8B5CF6", createdAt: "2024-01-15", order: 1, parentCategory: "libya" },
    { id: "libya-economy", name: "الاقتصاد", nameEn: "Economy", slug: "countries/libya/economy", articlesCount: 123, description: "الأخبار الاقتصادية والنفطية في ليبيا", isActive: true, icon: "💰", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "libya" },
    { id: "libya-society", name: "المجتمع", nameEn: "Society", slug: "countries/libya/society", articlesCount: 89, description: "الأخبار الاجتماعية والثقافية في ليبيا", isActive: true, icon: "👥", color: "#10B981", createdAt: "2024-01-15", order: 3, parentCategory: "libya" },
    { id: "libya-sports", name: "الرياضة", nameEn: "Sports", slug: "countries/libya/sports", articlesCount: 67, description: "الأخبار الرياضية والبطولات الليبية", isActive: true, icon: "⚽", color: "#EF4444", createdAt: "2024-01-15", order: 4, parentCategory: "libya" },
    { id: "libya-technology", name: "التكنولوجيا", nameEn: "Technology", slug: "countries/libya/technology", articlesCount: 76, description: "التطورات التقنية والرقمية في ليبيا", isActive: true, icon: "💻", color: "#3B82F6", createdAt: "2024-01-15", order: 5, parentCategory: "libya" },
    { id: "libya-health", name: "الصحة", nameEn: "Health", slug: "countries/libya/health", articlesCount: 98, description: "أخبار الصحة والرعاية الطبية في ليبيا", isActive: true, icon: "🏥", color: "#EC4899", createdAt: "2024-01-15", order: 6, parentCategory: "libya" },
    { id: "libya-education", name: "التعليم", nameEn: "Education", slug: "countries/libya/education", articlesCount: 112, description: "أخبار التعليم والجامعات الليبية", isActive: true, icon: "🎓", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "libya" },
    { id: "libya-tourism", name: "السياحة", nameEn: "Tourism", slug: "countries/libya/tourism", articlesCount: 134, description: "السياحة والآثار الرومانية في ليبيا", isActive: true, icon: "🏰", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "libya" },

    // Tunisia
    { id: "tunisia-politics", name: "السياسة", nameEn: "Politics", slug: "countries/tunisia/politics", articlesCount: 123, description: "الأخبار السياسية في الجمهورية التونسية", isActive: true, icon: "🏛️", color: "#10B981", createdAt: "2024-01-15", order: 1, parentCategory: "tunisia" },
    { id: "tunisia-economy", name: "الاقتصاد", nameEn: "Economy", slug: "countries/tunisia/economy", articlesCount: 98, description: "الأخبار الاقتصادية والتجارية في تونس", isActive: true, icon: "💰", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "tunisia" },
    { id: "tunisia-society", name: "المجتمع", nameEn: "Society", slug: "countries/tunisia/society", articlesCount: 156, description: "الأخبار الاجتماعية والثقافية في تونس", isActive: true, icon: "👥", color: "#8B5CF6", createdAt: "2024-01-15", order: 3, parentCategory: "tunisia" },
    { id: "tunisia-sports", name: "الرياضة", nameEn: "Sports", slug: "countries/tunisia/sports", articlesCount: 87, description: "الأخبار الرياضية والبطولات التونسية", isActive: true, icon: "⚽", color: "#EF4444", createdAt: "2024-01-15", order: 4, parentCategory: "tunisia" },
    { id: "tunisia-technology", name: "التكنولوجيا", nameEn: "Technology", slug: "countries/tunisia/technology", articlesCount: 76, description: "التطورات التقنية والرقمية في تونس", isActive: true, icon: "💻", color: "#3B82F6", createdAt: "2024-01-15", order: 5, parentCategory: "tunisia" },
    { id: "tunisia-health", name: "الصحة", nameEn: "Health", slug: "countries/tunisia/health", articlesCount: 112, description: "أخبار الصحة والرعاية الطبية في تونس", isActive: true, icon: "🏥", color: "#EC4899", createdAt: "2024-01-15", order: 6, parentCategory: "tunisia" },
    { id: "tunisia-education", name: "التعليم", nameEn: "Education", slug: "countries/tunisia/education", articlesCount: 89, description: "أخبار التعليم والجامعات التونسية", isActive: true, icon: "🎓", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "tunisia" },
    { id: "tunisia-tourism", name: "السياحة", nameEn: "Tourism", slug: "countries/tunisia/tourism", articlesCount: 134, description: "السياحة والآثار القرطاجية في تونس", isActive: true, icon: "🏰", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "tunisia" },

    // Algeria
    { id: "algeria-politics", name: "السياسة", nameEn: "Politics", slug: "countries/algeria/politics", articlesCount: 145, description: "الأخبار السياسية في الجمهورية الجزائرية", isActive: true, icon: "🏛️", color: "#8B5CF6", createdAt: "2024-01-15", order: 1, parentCategory: "algeria" },
    { id: "algeria-economy", name: "الاقتصاد", nameEn: "Economy", slug: "countries/algeria/economy", articlesCount: 167, description: "الأخبار الاقتصادية والغازية في الجزائر", isActive: true, icon: "💰", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "algeria" },
    { id: "algeria-society", name: "المجتمع", nameEn: "Society", slug: "countries/algeria/society", articlesCount: 123, description: "الأخبار الاجتماعية والثقافية في الجزائر", isActive: true, icon: "👥", color: "#10B981", createdAt: "2024-01-15", order: 3, parentCategory: "algeria" },
    { id: "algeria-sports", name: "الرياضة", nameEn: "Sports", slug: "countries/algeria/sports", articlesCount: 98, description: "الأخبار الرياضية والبطولات الجزائرية", isActive: true, icon: "⚽", color: "#EF4444", createdAt: "2024-01-15", order: 4, parentCategory: "algeria" },
    { id: "algeria-technology", name: "التكنولوجيا", nameEn: "Technology", slug: "countries/algeria/technology", articlesCount: 76, description: "التطورات التقنية والرقمية في الجزائر", isActive: true, icon: "💻", color: "#3B82F6", createdAt: "2024-01-15", order: 5, parentCategory: "algeria" },
    { id: "algeria-health", name: "الصحة", nameEn: "Health", slug: "countries/algeria/health", articlesCount: 89, description: "أخبار الصحة والرعاية الطبية في الجزائر", isActive: true, icon: "🏥", color: "#EC4899", createdAt: "2024-01-15", order: 6, parentCategory: "algeria" },
    { id: "algeria-education", name: "التعليم", nameEn: "Education", slug: "countries/algeria/education", articlesCount: 112, description: "أخبار التعليم والجامعات الجزائرية", isActive: true, icon: "🎓", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "algeria" },
    { id: "algeria-tourism", name: "السياحة", nameEn: "Tourism", slug: "countries/algeria/tourism", articlesCount: 134, description: "السياحة والصحراء الكبرى في الجزائر", isActive: true, icon: "🏰", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "algeria" },

    // Morocco
    { id: "morocco-politics", name: "السياسة", nameEn: "Politics", slug: "countries/morocco/politics", articlesCount: 156, description: "الأخبار السياسية في المملكة المغربية", isActive: true, icon: "🏛️", color: "#EC4899", createdAt: "2024-01-15", order: 1, parentCategory: "morocco" },
    { id: "morocco-economy", name: "الاقتصاد", nameEn: "Economy", slug: "countries/morocco/economy", articlesCount: 189, description: "الأخبار الاقتصادية والتجارية في المغرب", isActive: true, icon: "💰", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "morocco" },
    { id: "morocco-society", name: "المجتمع", nameEn: "Society", slug: "countries/morocco/society", articlesCount: 134, description: "الأخبار الاجتماعية والثقافية في المغرب", isActive: true, icon: "👥", color: "#8B5CF6", createdAt: "2024-01-15", order: 3, parentCategory: "morocco" },
    { id: "morocco-sports", name: "الرياضة", nameEn: "Sports", slug: "countries/morocco/sports", articlesCount: 167, description: "الأخبار الرياضية وكأس العالم في المغرب", isActive: true, icon: "⚽", color: "#10B981", createdAt: "2024-01-15", order: 4, parentCategory: "morocco" },
    { id: "morocco-technology", name: "التكنولوجيا", nameEn: "Technology", slug: "countries/morocco/technology", articlesCount: 98, description: "التطورات التقنية والرقمية في المغرب", isActive: true, icon: "💻", color: "#3B82F6", createdAt: "2024-01-15", order: 5, parentCategory: "morocco" },
    { id: "morocco-health", name: "الصحة", nameEn: "Health", slug: "countries/morocco/health", articlesCount: 112, description: "أخبار الصحة والرعاية الطبية في المغرب", isActive: true, icon: "🏥", color: "#EF4444", createdAt: "2024-01-15", order: 6, parentCategory: "morocco" },
    { id: "morocco-education", name: "التعليم", nameEn: "Education", slug: "countries/morocco/education", articlesCount: 87, description: "أخبار التعليم والجامعات المغربية", isActive: true, icon: "🎓", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "morocco" },
    { id: "morocco-tourism", name: "السياحة", nameEn: "Tourism", slug: "countries/morocco/tourism", articlesCount: 245, description: "السياحة في مراكش وفاس والدار البيضاء", isActive: true, icon: "🏰", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "morocco" },

    // Sudan
    { id: "sudan-politics", name: "السياسة", nameEn: "Politics", slug: "countries/sudan/politics", articlesCount: 178, description: "الأخبار السياسية في جمهورية السودان", isActive: true, icon: "🏛️", color: "#3B82F6", createdAt: "2024-01-15", order: 1, parentCategory: "sudan" },
    { id: "sudan-economy", name: "الاقتصاد", nameEn: "Economy", slug: "countries/sudan/economy", articlesCount: 123, description: "الأخبار الاقتصادية والزراعية في السودان", isActive: true, icon: "💰", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "sudan" },
    { id: "sudan-society", name: "المجتمع", nameEn: "Society", slug: "countries/sudan/society", articlesCount: 145, description: "الأخبار الاجتماعية والثقافية في السودان", isActive: true, icon: "👥", color: "#8B5CF6", createdAt: "2024-01-15", order: 3, parentCategory: "sudan" },
    { id: "sudan-sports", name: "الرياضة", nameEn: "Sports", slug: "countries/sudan/sports", articlesCount: 89, description: "الأخبار الرياضية والبطولات السودانية", isActive: true, icon: "⚽", color: "#10B981", createdAt: "2024-01-15", order: 4, parentCategory: "sudan" },
    { id: "sudan-technology", name: "التكنولوجيا", nameEn: "Technology", slug: "countries/sudan/technology", articlesCount: 67, description: "التطورات التقنية والرقمية في السودان", isActive: true, icon: "💻", color: "#EF4444", createdAt: "2024-01-15", order: 5, parentCategory: "sudan" },
    { id: "sudan-health", name: "الصحة", nameEn: "Health", slug: "countries/sudan/health", articlesCount: 98, description: "أخبار الصحة والرعاية الطبية في السودان", isActive: true, icon: "🏥", color: "#EC4899", createdAt: "2024-01-15", order: 6, parentCategory: "sudan" },
    { id: "sudan-education", name: "التعليم", nameEn: "Education", slug: "countries/sudan/education", articlesCount: 76, description: "أخبار التعليم والجامعات السودانية", isActive: true, icon: "🎓", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "sudan" },
    { id: "sudan-tourism", name: "السياحة", nameEn: "Tourism", slug: "countries/sudan/tourism", articlesCount: 112, description: "السياحة والآثار النوبية في السودان", isActive: true, icon: "🏰", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "sudan" },

    // Somalia
    { id: "somalia-politics", name: "السياسة", nameEn: "Politics", slug: "countries/somalia/politics", articlesCount: 134, description: "الأخبار السياسية في جمهورية الصومال", isActive: true, icon: "🏛️", color: "#8B5CF6", createdAt: "2024-01-15", order: 1, parentCategory: "somalia" },
    { id: "somalia-economy", name: "الاقتصاد", nameEn: "Economy", slug: "countries/somalia/economy", articlesCount: 89, description: "الأخبار الاقتصادية والتجارية في الصومال", isActive: true, icon: "💰", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "somalia" },
    { id: "somalia-society", name: "المجتمع", nameEn: "Society", slug: "countries/somalia/society", articlesCount: 123, description: "الأخبار الاجتماعية والثقافية في الصومال", isActive: true, icon: "👥", color: "#10B981", createdAt: "2024-01-15", order: 3, parentCategory: "somalia" },
    { id: "somalia-sports", name: "الرياضة", nameEn: "Sports", slug: "countries/somalia/sports", articlesCount: 67, description: "الأخبار الرياضية والبطولات الصومالية", isActive: true, icon: "⚽", color: "#EF4444", createdAt: "2024-01-15", order: 4, parentCategory: "somalia" },
    { id: "somalia-technology", name: "التكنولوجيا", nameEn: "Technology", slug: "countries/somalia/technology", articlesCount: 54, description: "التطورات التقنية والرقمية في الصومال", isActive: true, icon: "💻", color: "#3B82F6", createdAt: "2024-01-15", order: 5, parentCategory: "somalia" },
    { id: "somalia-health", name: "الصحة", nameEn: "Health", slug: "countries/somalia/health", articlesCount: 78, description: "أخبار الصحة والرعاية الطبية في الصومال", isActive: true, icon: "🏥", color: "#EC4899", createdAt: "2024-01-15", order: 6, parentCategory: "somalia" },
    { id: "somalia-education", name: "التعليم", nameEn: "Education", slug: "countries/somalia/education", articlesCount: 98, description: "أخبار التعليم والجامعات الصومالية", isActive: true, icon: "🎓", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "somalia" },
    { id: "somalia-tourism", name: "السياحة", nameEn: "Tourism", slug: "countries/somalia/tourism", articlesCount: 76, description: "السياحة والساحل الصومالي", isActive: true, icon: "🏰", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "somalia" },

    // Djibouti
    { id: "djibouti-politics", name: "السياسة", nameEn: "Politics", slug: "countries/djibouti/politics", articlesCount: 87, description: "الأخبار السياسية في جمهورية جيبوتي", isActive: true, icon: "🏛️", color: "#EC4899", createdAt: "2024-01-15", order: 1, parentCategory: "djibouti" },
    { id: "djibouti-economy", name: "الاقتصاد", nameEn: "Economy", slug: "countries/djibouti/economy", articlesCount: 112, description: "الأخبار الاقتصادية والمواني في جيبوتي", isActive: true, icon: "💰", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "djibouti" },
    { id: "djibouti-society", name: "المجتمع", nameEn: "Society", slug: "countries/djibouti/society", articlesCount: 76, description: "الأخبار الاجتماعية والثقافية في جيبوتي", isActive: true, icon: "👥", color: "#8B5CF6", createdAt: "2024-01-15", order: 3, parentCategory: "djibouti" },
    { id: "djibouti-sports", name: "الرياضة", nameEn: "Sports", slug: "countries/djibouti/sports", articlesCount: 54, description: "الأخبار الرياضية والبطولات الجيبوتية", isActive: true, icon: "⚽", color: "#10B981", createdAt: "2024-01-15", order: 4, parentCategory: "djibouti" },
    { id: "djibouti-technology", name: "التكنولوجيا", nameEn: "Technology", slug: "countries/djibouti/technology", articlesCount: 43, description: "التطورات التقنية والرقمية في جيبوتي", isActive: true, icon: "💻", color: "#3B82F6", createdAt: "2024-01-15", order: 5, parentCategory: "djibouti" },
    { id: "djibouti-health", name: "الصحة", nameEn: "Health", slug: "countries/djibouti/health", articlesCount: 67, description: "أخبار الصحة والرعاية الطبية في جيبوتي", isActive: true, icon: "🏥", color: "#EF4444", createdAt: "2024-01-15", order: 6, parentCategory: "djibouti" },
    { id: "djibouti-education", name: "التعليم", nameEn: "Education", slug: "countries/djibouti/education", articlesCount: 89, description: "أخبار التعليم والجامعات الجيبوتية", isActive: true, icon: "🎓", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "djibouti" },
    { id: "djibouti-tourism", name: "السياحة", nameEn: "Tourism", slug: "countries/djibouti/tourism", articlesCount: 98, description: "السياحة والطبيعة البركانية في جيبوتي", isActive: true, icon: "🏰", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "djibouti" },

    // Comoros
    { id: "comoros-politics", name: "السياسة", nameEn: "Politics", slug: "countries/comoros/politics", articlesCount: 65, description: "الأخبار السياسية في جزر القمر", isActive: true, icon: "🏛️", color: "#10B981", createdAt: "2024-01-15", order: 1, parentCategory: "comoros" },
    { id: "comoros-economy", name: "الاقتصاد", nameEn: "Economy", slug: "countries/comoros/economy", articlesCount: 78, description: "الأخبار الاقتصادية والزراعية في جزر القمر", isActive: true, icon: "💰", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "comoros" },
    { id: "comoros-society", name: "المجتمع", nameEn: "Society", slug: "countries/comoros/society", articlesCount: 54, description: "الأخبار الاجتماعية والثقافية في جزر القمر", isActive: true, icon: "👥", color: "#8B5CF6", createdAt: "2024-01-15", order: 3, parentCategory: "comoros" },
    { id: "comoros-sports", name: "الرياضة", nameEn: "Sports", slug: "countries/comoros/sports", articlesCount: 43, description: "الأخبار الرياضية والبطولات القمرية", isActive: true, icon: "⚽", color: "#EF4444", createdAt: "2024-01-15", order: 4, parentCategory: "comoros" },
    { id: "comoros-technology", name: "التكنولوجيا", nameEn: "Technology", slug: "countries/comoros/technology", articlesCount: 32, description: "التطورات التقنية والرقمية في جزر القمر", isActive: true, icon: "💻", color: "#3B82F6", createdAt: "2024-01-15", order: 5, parentCategory: "comoros" },
    { id: "comoros-health", name: "الصحة", nameEn: "Health", slug: "countries/comoros/health", articlesCount: 56, description: "أخبار الصحة والرعاية الطبية في جزر القمر", isActive: true, icon: "🏥", color: "#EC4899", createdAt: "2024-01-15", order: 6, parentCategory: "comoros" },
    { id: "comoros-education", name: "التعليم", nameEn: "Education", slug: "countries/comoros/education", articlesCount: 67, description: "أخبار التعليم والجامعات القمرية", isActive: true, icon: "🎓", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "comoros" },
    { id: "comoros-tourism", name: "السياحة", nameEn: "Tourism", slug: "countries/comoros/tourism", articlesCount: 89, description: "السياحة والجزر الاستوائية في جزر القمر", isActive: true, icon: "🏰", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "comoros" },

    // Mauritania
    { id: "mauritania-politics", name: "السياسة", nameEn: "Politics", slug: "countries/mauritania/politics", articlesCount: 98, description: "الأخبار السياسية في الجمهورية الموريتانية", isActive: true, icon: "🏛️", color: "#8B5CF6", createdAt: "2024-01-15", order: 1, parentCategory: "mauritania" },
    { id: "mauritania-economy", name: "الاقتصاد", nameEn: "Economy", slug: "countries/mauritania/economy", articlesCount: 123, description: "الأخبار الاقتصادية والثروة السمكية في موريتانيا", isActive: true, icon: "💰", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "mauritania" },
    { id: "mauritania-society", name: "المجتمع", nameEn: "Society", slug: "countries/mauritania/society", articlesCount: 87, description: "الأخبار الاجتماعية والثقافية في موريتانيا", isActive: true, icon: "👥", color: "#10B981", createdAt: "2024-01-15", order: 3, parentCategory: "mauritania" },
    { id: "mauritania-sports", name: "الرياضة", nameEn: "Sports", slug: "countries/mauritania/sports", articlesCount: 65, description: "الأخبار الرياضية والبطولات الموريتانية", isActive: true, icon: "⚽", color: "#EF4444", createdAt: "2024-01-15", order: 4, parentCategory: "mauritania" },
    { id: "mauritania-technology", name: "التكنولوجيا", nameEn: "Technology", slug: "countries/mauritania/technology", articlesCount: 54, description: "التطورات التقنية والرقمية في موريتانيا", isActive: true, icon: "💻", color: "#3B82F6", createdAt: "2024-01-15", order: 5, parentCategory: "mauritania" },
    { id: "mauritania-health", name: "الصحة", nameEn: "Health", slug: "countries/mauritania/health", articlesCount: 76, description: "أخبار الصحة والرعاية الطبية في موريتانيا", isActive: true, icon: "🏥", color: "#EC4899", createdAt: "2024-01-15", order: 6, parentCategory: "mauritania" },
    { id: "mauritania-education", name: "التعليم", nameEn: "Education", slug: "countries/mauritania/education", articlesCount: 89, description: "أخبار التعليم والجامعات الموريتانية", isActive: true, icon: "🎓", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "mauritania" },
    { id: "mauritania-tourism", name: "السياحة", nameEn: "Tourism", slug: "countries/mauritania/tourism", articlesCount: 112, description: "السياحة والصحراء في موريتانيا", isActive: true, icon: "🏰", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "mauritania" },

    // Yemen
    { id: "yemen-politics", name: "السياسة", nameEn: "Politics", slug: "countries/yemen/politics", articlesCount: 189, description: "الأخبار السياسية في الجمهورية اليمنية", isActive: true, icon: "🏛️", color: "#EF4444", createdAt: "2024-01-15", order: 1, parentCategory: "yemen" },
    { id: "yemen-economy", name: "الاقتصاد", nameEn: "Economy", slug: "countries/yemen/economy", articlesCount: 134, description: "الأخبار الاقتصادية والنفطية في اليمن", isActive: true, icon: "💰", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "yemen" },
    { id: "yemen-society", name: "المجتمع", nameEn: "Society", slug: "countries/yemen/society", articlesCount: 156, description: "الأخبار الاجتماعية والثقافية في اليمن", isActive: true, icon: "👥", color: "#8B5CF6", createdAt: "2024-01-15", order: 3, parentCategory: "yemen" },
    { id: "yemen-sports", name: "الرياضة", nameEn: "Sports", slug: "countries/yemen/sports", articlesCount: 87, description: "الأخبار الرياضية والبطولات اليمنية", isActive: true, icon: "⚽", color: "#10B981", createdAt: "2024-01-15", order: 4, parentCategory: "yemen" },
    { id: "yemen-technology", name: "التكنولوجيا", nameEn: "Technology", slug: "countries/yemen/technology", articlesCount: 67, description: "التطورات التقنية والرقمية في اليمن", isActive: true, icon: "💻", color: "#3B82F6", createdAt: "2024-01-15", order: 5, parentCategory: "yemen" },
    { id: "yemen-health", name: "الصحة", nameEn: "Health", slug: "countries/yemen/health", articlesCount: 98, description: "أخبار الصحة والرعاية الطبية في اليمن", isActive: true, icon: "🏥", color: "#EC4899", createdAt: "2024-01-15", order: 6, parentCategory: "yemen" },
    { id: "yemen-education", name: "التعليم", nameEn: "Education", slug: "countries/yemen/education", articlesCount: 112, description: "أخبار التعليم والجامعات اليمنية", isActive: true, icon: "🎓", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "yemen" },
    { id: "yemen-tourism", name: "السياحة", nameEn: "Tourism", slug: "countries/yemen/tourism", articlesCount: 123, description: "السياحة والآثار التاريخية في اليمن", isActive: true, icon: "🏰", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "yemen" }
  ]);

  // Filter categories based on selected page
  const categories = allCategories.filter(cat => cat.parentCategory === selectedPage);

  const pageInfo = {
    news: { name: "الأخبار", slug: "", icon: "📰" },
    business: { name: "الأعمال", slug: "business", icon: "💼" },
    sports: { name: "الرياضة", slug: "sports", icon: "⚽" },
    technology: { name: "التكنولوجيا", slug: "technology", icon: "💻" },
    entertainment: { name: "الترفيه", slug: "entertainment", icon: "🎬" },
    science: { name: "العلوم", slug: "science", icon: "🔬" },
    health: { name: "الصحة", slug: "health", icon: "🏥" },
    culture: { name: "الثقافة", slug: "culture", icon: "🎭" },
    religion: { name: "الدين", slug: "religion", icon: "🕌" },
    "saudi-arabia": { name: "السعودية", slug: "countries/saudi-arabia", icon: "🇸🇦" },
    "uae": { name: "الإمارات", slug: "countries/uae", icon: "🇦🇪" },
    "egypt": { name: "مصر", slug: "countries/egypt", icon: "🇪🇬" },
    "qatar": { name: "قطر", slug: "countries/qatar", icon: "🇶🇦" },
    "kuwait": { name: "الكويت", slug: "countries/kuwait", icon: "🇰🇼" },
    "bahrain": { name: "البحرين", slug: "countries/bahrain", icon: "🇧🇭" },
    "oman": { name: "عُمان", slug: "countries/oman", icon: "🇴🇲" },
    "jordan": { name: "الأردن", slug: "countries/jordan", icon: "🇯🇴" },
    "lebanon": { name: "لبنان", slug: "countries/lebanon", icon: "🇱🇧" },
    "syria": { name: "سوريا", slug: "countries/syria", icon: "🇸🇾" },
    "palestine": { name: "فلسطين", slug: "countries/palestine", icon: "🇵🇸" },
    "iraq": { name: "العراق", slug: "countries/iraq", icon: "🇮🇶" },
    "libya": { name: "ليبيا", slug: "countries/libya", icon: "🇱🇾" },
    "tunisia": { name: "تونس", slug: "countries/tunisia", icon: "🇹🇳" },
    "algeria": { name: "الجزائر", slug: "countries/algeria", icon: "🇩🇿" },
    "morocco": { name: "المغرب", slug: "countries/morocco", icon: "🇲🇦" },
    "sudan": { name: "السودان", slug: "countries/sudan", icon: "🇸🇩" },
    "somalia": { name: "الصومال", slug: "countries/somalia", icon: "🇸🇴" },
    "djibouti": { name: "جيبوتي", slug: "countries/djibouti", icon: "🇩🇯" },
    "comoros": { name: "جزر القمر", slug: "countries/comoros", icon: "🇰🇲" },
    "mauritania": { name: "موريتانيا", slug: "countries/mauritania", icon: "🇲🇷" },
    "yemen": { name: "اليمن", slug: "countries/yemen", icon: "🇾🇪" }
  };

  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    category.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeCategories = categories.filter(cat => cat.isActive).length;
  const totalArticles = categories.reduce((sum, cat) => sum + cat.articlesCount, 0);

  return (
    <AdminDashboard>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">إدارة التصنيفات</h1>
            <p className="text-gray-600">إدارة التصنيفات الفرعية لجميع صفحات الموقع وإعادة ترتيبها</p>
          </div>
          <button 
            onClick={handleAddNewCategory}
            className="bg-[#EC4E20] text-white px-6 py-2 rounded-lg hover:bg-[#FF9505] transition-colors flex items-center"
          >
            <Plus className="h-4 w-4 ml-2" />
            إضافة تصنيف جديد
          </button>
        </div>

        {/* Page Selector */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex gap-4">
            {/* Combined Pages and Countries Dropdown */}
            <div className="flex-1">
              <select
                value={selectedPage}
                onChange={(e) => setSelectedPage(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
              >
                <optgroup label="📰 صفحات المحتوى">
                  {Object.entries(pageInfo).filter(([key]) => 
                    ['news', 'business', 'sports', 'technology', 'entertainment', 'science', 'health', 'culture', 'religion'].includes(key)
                  ).map(([key, page]) => {
                    const categoryCount = allCategories.filter(cat => cat.parentCategory === key).length;
                    return (
                      <option key={key} value={key}>
                        {page.name} ({categoryCount} تصنيف)
                      </option>
                    );
                  })}
                </optgroup>
                <optgroup label="🏛️ دول الخليج العربي">
                  {Object.entries(pageInfo).filter(([key]) => 
                    ['saudi-arabia', 'uae', 'qatar', 'kuwait', 'bahrain', 'oman'].includes(key)
                  ).map(([key, page]) => {
                    const categoryCount = allCategories.filter(cat => cat.parentCategory === key).length;
                    return (
                      <option key={key} value={key}>
                        {page.name} ({categoryCount} تصنيف)
                      </option>
                    );
                  })}
                </optgroup>
                <optgroup label="🏛️ بلاد الشام">
                  {Object.entries(pageInfo).filter(([key]) => 
                    ['jordan', 'lebanon', 'syria', 'palestine'].includes(key)
                  ).map(([key, page]) => {
                    const categoryCount = allCategories.filter(cat => cat.parentCategory === key).length;
                    return (
                      <option key={key} value={key}>
                        {page.name} ({categoryCount} تصنيف)
                      </option>
                    );
                  })}
                </optgroup>
                <optgroup label="🏛️ شمال أفريقيا">
                  {Object.entries(pageInfo).filter(([key]) => 
                    ['egypt', 'libya', 'tunisia', 'algeria', 'morocco'].includes(key)
                  ).map(([key, page]) => {
                    const categoryCount = allCategories.filter(cat => cat.parentCategory === key).length;
                    return (
                      <option key={key} value={key}>
                        {page.name} ({categoryCount} تصنيف)
                      </option>
                    );
                  })}
                </optgroup>
                <optgroup label="🏛️ الشرق الأوسط وأفريقيا">
                  {Object.entries(pageInfo).filter(([key]) => 
                    ['iraq', 'yemen', 'sudan', 'somalia', 'djibouti', 'comoros', 'mauritania'].includes(key)
                  ).map(([key, page]) => {
                    const categoryCount = allCategories.filter(cat => cat.parentCategory === key).length;
                    return (
                      <option key={key} value={key}>
                        {page.name} ({categoryCount} تصنيف)
                      </option>
                    );
                  })}
                </optgroup>
              </select>
            </div>

            {/* Preview Button */}
            <div className="flex items-end">
              <button 
                onClick={() => {
                  const currentPage = pageInfo[selectedPage as keyof typeof pageInfo];
                  if (currentPage) {
                    const url = currentPage.slug ? `/${currentPage.slug}` : '/';
                    window.open(url, '_blank');
                  }
                }}
                className="bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <Eye className="h-4 w-4" />
                معاينة الصفحة
              </button>
            </div>
          </div>

          {/* Current Selection Info */}
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center">
              <div className="text-2xl ml-3">
                {pageInfo[selectedPage as keyof typeof pageInfo]?.icon}
              </div>
              <div>
                <h3 className="font-medium text-gray-900">
                  {pageInfo[selectedPage as keyof typeof pageInfo]?.name}
                </h3>
                <p className="text-sm text-gray-600">
                  {categories.length} تصنيف فرعي متاح
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Tag className="h-6 w-6 text-blue-600" />
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-gray-600">إجمالي التصنيفات</p>
                <p className="text-2xl font-bold text-gray-900">{categories.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <Eye className="h-6 w-6 text-green-600" />
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-gray-600">التصنيفات النشطة</p>
                <p className="text-2xl font-bold text-gray-900">{activeCategories}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Tag className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-gray-600">إجمالي المقالات</p>
                <p className="text-2xl font-bold text-gray-900">{totalArticles}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Settings className="h-6 w-6 text-purple-600" />
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-gray-600">متوسط المقالات</p>
                <p className="text-2xl font-bold text-gray-900">{Math.round(totalArticles / categories.length)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="البحث في التصنيفات..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pr-10 pl-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Categories Table with Drag & Drop */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                تصنيفات {pageInfo[selectedPage as keyof typeof pageInfo]?.name} ({categories.length})
              </h2>
              <p className="text-sm text-gray-500">اسحب واتركب لإعادة الترتيب</p>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الترتيب
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    التصنيف
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الوصف
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    المقالات
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الحالة
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الإجراءات
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredCategories.sort((a, b) => a.order - b.order).map((category) => (
                  <tr 
                    key={category.id} 
                    className={`hover:bg-gray-50 transition-colors ${draggedItem === category.id ? 'opacity-50' : ''}`}
                    draggable="true"
                    onDragStart={(e) => handleDragStart(e, category.id)}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, category.id)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <GripVertical className="h-4 w-4 text-gray-400 cursor-move ml-2" />
                        <span className="text-sm font-medium text-gray-900">{category.order}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div 
                          className="w-10 h-10 rounded-lg flex items-center justify-center text-lg ml-3"
                          style={{ backgroundColor: category.color + '20' }}
                        >
                          {category.icon}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{category.name}</div>
                          <div className="text-sm text-gray-500">{category.nameEn}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 max-w-xs truncate">
                        {category.description}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{category.articlesCount}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        category.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {category.isActive ? 'نشط' : 'غير نشط'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2 space-x-reverse">
                        <button 
                          onClick={() => handleViewCategory(category.slug)}
                          className="text-blue-600 hover:text-blue-900 flex items-center"
                          title="زيارة صفحة التصنيف"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleEditCategory(category.id)}
                          className="text-yellow-600 hover:text-yellow-900"
                          title="تعديل التصنيف"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteCategory(category.id)}
                          className="text-red-600 hover:text-red-900"
                          title="حذف التصنيف"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add Category Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <h3 className="text-lg font-semibold mb-4">
                إضافة تصنيف جديد
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">الاسم بالعربية *</label>
                  <input
                    type="text"
                    value={addForm.name}
                    onChange={(e) => setAddForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder="تكنولوجيا"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">الاسم بالإنجليزية *</label>
                  <input
                    type="text"
                    value={addForm.nameEn}
                    onChange={(e) => setAddForm(prev => ({ ...prev, nameEn: e.target.value }))}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder="Technology"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">الوصف *</label>
                  <textarea
                    value={addForm.description}
                    onChange={(e) => setAddForm(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder="وصف التصنيف"
                    rows={3}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">الأيقونة (إيموجي) *</label>
                  <input
                    type="text"
                    value={addForm.icon}
                    onChange={(e) => setAddForm(prev => ({ ...prev, icon: e.target.value }))}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder="💻"
                    maxLength={4}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">اللون</label>
                  <input
                    type="color"
                    value={addForm.color}
                    onChange={(e) => setAddForm(prev => ({ ...prev, color: e.target.value }))}
                    className="w-full p-1 border border-gray-300 rounded-md h-10"
                  />
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button 
                  onClick={handleSaveNewCategory}
                  className="flex-1 px-4 py-2 bg-[#EC4E20] text-white rounded-md hover:bg-[#FF9505] transition-colors"
                >
                  إضافة التصنيف
                </button>
                <button 
                  onClick={handleCancelAdd}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Category Modal */}
        {showEditModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <h3 className="text-lg font-semibold mb-4">
                تعديل التصنيف
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">الاسم بالعربية *</label>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder="تكنولوجيا"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">الاسم بالإنجليزية *</label>
                  <input
                    type="text"
                    value={editForm.nameEn}
                    onChange={(e) => setEditForm(prev => ({ ...prev, nameEn: e.target.value }))}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder="Technology"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">الوصف *</label>
                  <textarea
                    value={editForm.description}
                    onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder="وصف التصنيف"
                    rows={3}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">الأيقونة (إيموجي) *</label>
                  <input
                    type="text"
                    value={editForm.icon}
                    onChange={(e) => setEditForm(prev => ({ ...prev, icon: e.target.value }))}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder="💻"
                    maxLength={4}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">اللون</label>
                  <input
                    type="color"
                    value={editForm.color}
                    onChange={(e) => setEditForm(prev => ({ ...prev, color: e.target.value }))}
                    className="w-full p-1 border border-gray-300 rounded-md h-10"
                  />
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button 
                  onClick={handleSaveCategory}
                  className="flex-1 px-4 py-2 bg-[#EC4E20] text-white rounded-md hover:bg-[#FF9505] transition-colors"
                >
                  حفظ التعديلات
                </button>
                <button 
                  onClick={handleCancelEdit}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminDashboard>
  );
}