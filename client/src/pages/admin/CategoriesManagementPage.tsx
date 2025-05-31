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

    // All other category pages - 8 categories each (Sports, Technology, Entertainment, Science, Health, Culture, Religion)
    // Sports subcategories
    { id: "football", name: "كرة القدم", nameEn: "Football", slug: "sports/football", articlesCount: 234, description: "أخبار كرة القدم المحلية والعالمية", isActive: true, icon: "⚽", color: "#10B981", createdAt: "2024-01-15", order: 1, parentCategory: "sports" },
    { id: "basketball", name: "كرة السلة", nameEn: "Basketball", slug: "sports/basketball", articlesCount: 89, description: "أخبار كرة السلة العربية والعالمية", isActive: true, icon: "🏀", color: "#F59E0B", createdAt: "2024-01-15", order: 2, parentCategory: "sports" },
    { id: "tennis", name: "التنس", nameEn: "Tennis", slug: "sports/tennis", articlesCount: 67, description: "بطولات التنس والأخبار الرياضية", isActive: true, icon: "🎾", color: "#EF4444", createdAt: "2024-01-15", order: 3, parentCategory: "sports" },
    { id: "swimming", name: "السباحة", nameEn: "Swimming", slug: "sports/swimming", articlesCount: 45, description: "منافسات السباحة والرياضات المائية", isActive: true, icon: "🏊‍♂️", color: "#06B6D4", createdAt: "2024-01-15", order: 4, parentCategory: "sports" },
    { id: "athletics", name: "ألعاب القوى", nameEn: "Athletics", slug: "sports/athletics", articlesCount: 78, description: "منافسات ألعاب القوى والماراثون", isActive: true, icon: "🏃‍♂️", color: "#8B5CF6", createdAt: "2024-01-15", order: 5, parentCategory: "sports" },
    { id: "motorsports", name: "رياضة السيارات", nameEn: "Motorsports", slug: "sports/motorsports", articlesCount: 56, description: "الفورمولا وسباقات السيارات", isActive: true, icon: "🏎️", color: "#EC4899", createdAt: "2024-01-15", order: 6, parentCategory: "sports" },
    { id: "martial-arts", name: "الفنون القتالية", nameEn: "Martial Arts", slug: "sports/martial-arts", articlesCount: 34, description: "الكاراتيه والجودو والملاكمة", isActive: true, icon: "🥋", color: "#059669", createdAt: "2024-01-15", order: 7, parentCategory: "sports" },
    { id: "olympics", name: "الألعاب الأولمبية", nameEn: "Olympics", slug: "sports/olympics", articlesCount: 92, description: "أخبار الألعاب الأولمبية والبارالمبية", isActive: true, icon: "🏅", color: "#F59E0B", createdAt: "2024-01-15", order: 8, parentCategory: "sports" },

    // Technology subcategories
    { id: "ai", name: "الذكاء الاصطناعي", nameEn: "Artificial Intelligence", slug: "technology/ai", articlesCount: 156, description: "أحدث تطورات الذكاء الاصطناعي والتعلم الآلي", isActive: true, icon: "🤖", color: "#3B82F6", createdAt: "2024-01-15", order: 1, parentCategory: "technology" },
    { id: "mobile", name: "الهواتف الذكية", nameEn: "Mobile Technology", slug: "technology/mobile", articlesCount: 198, description: "أخبار الهواتف الذكية والتطبيقات", isActive: true, icon: "📱", color: "#10B981", createdAt: "2024-01-15", order: 2, parentCategory: "technology" },
    { id: "software", name: "البرمجيات", nameEn: "Software", slug: "technology/software", articlesCount: 134, description: "تطوير البرمجيات والتطبيقات الجديدة", isActive: true, icon: "💻", color: "#F59E0B", createdAt: "2024-01-15", order: 3, parentCategory: "technology" },
    { id: "cybersecurity", name: "الأمن السيبراني", nameEn: "Cybersecurity", slug: "technology/cybersecurity", articlesCount: 87, description: "أخبار الأمن السيبراني وحماية البيانات", isActive: true, icon: "🔒", color: "#EF4444", createdAt: "2024-01-15", order: 4, parentCategory: "technology" },
    { id: "blockchain", name: "البلوك تشين", nameEn: "Blockchain", slug: "technology/blockchain", articlesCount: 76, description: "تقنية البلوك تشين والعملات الرقمية", isActive: true, icon: "⛓️", color: "#8B5CF6", createdAt: "2024-01-15", order: 5, parentCategory: "technology" },
    { id: "robotics", name: "الروبوتات", nameEn: "Robotics", slug: "technology/robotics", articlesCount: 65, description: "تطوير الروبوتات والأتمتة", isActive: true, icon: "🤖", color: "#06B6D4", createdAt: "2024-01-15", order: 6, parentCategory: "technology" },
    { id: "iot", name: "إنترنت الأشياء", nameEn: "Internet of Things", slug: "technology/iot", articlesCount: 54, description: "تقنيات إنترنت الأشياء والمنازل الذكية", isActive: true, icon: "🌐", color: "#EC4899", createdAt: "2024-01-15", order: 7, parentCategory: "technology" },
    { id: "gaming", name: "الألعاب", nameEn: "Gaming", slug: "technology/gaming", articlesCount: 123, description: "ألعاب الفيديو والتقنيات التفاعلية", isActive: true, icon: "🎮", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "technology" },

    // Entertainment subcategories
    { id: "movies", name: "السينما", nameEn: "Movies", slug: "entertainment/movies", articlesCount: 189, description: "أحدث الأفلام العربية والعالمية", isActive: true, icon: "🎬", color: "#EC4899", createdAt: "2024-01-15", order: 1, parentCategory: "entertainment" },
    { id: "music", name: "الموسيقى", nameEn: "Music", slug: "entertainment/music", articlesCount: 145, description: "أخبار الموسيقى والمطربين العرب", isActive: true, icon: "🎵", color: "#8B5CF6", createdAt: "2024-01-15", order: 2, parentCategory: "entertainment" },
    { id: "tv-shows", name: "المسلسلات", nameEn: "TV Shows", slug: "entertainment/tv-shows", articlesCount: 167, description: "المسلسلات العربية والأجنبية", isActive: true, icon: "📺", color: "#06B6D4", createdAt: "2024-01-15", order: 3, parentCategory: "entertainment" },
    { id: "celebrities", name: "المشاهير", nameEn: "Celebrities", slug: "entertainment/celebrities", articlesCount: 234, description: "أخبار المشاهير والنجوم العرب", isActive: true, icon: "⭐", color: "#F59E0B", createdAt: "2024-01-15", order: 4, parentCategory: "entertainment" },
    { id: "theater", name: "المسرح", nameEn: "Theater", slug: "entertainment/theater", articlesCount: 67, description: "العروض المسرحية والفنون الأدائية", isActive: true, icon: "🎭", color: "#3B82F6", createdAt: "2024-01-15", order: 5, parentCategory: "entertainment" },
    { id: "comedy", name: "الكوميديا", nameEn: "Comedy", slug: "entertainment/comedy", articlesCount: 78, description: "البرامج الكوميدية والفكاهة", isActive: true, icon: "😂", color: "#10B981", createdAt: "2024-01-15", order: 6, parentCategory: "entertainment" },
    { id: "festivals", name: "المهرجانات", nameEn: "Festivals", slug: "entertainment/festivals", articlesCount: 89, description: "المهرجانات السينمائية والموسيقية", isActive: true, icon: "🎪", color: "#EF4444", createdAt: "2024-01-15", order: 7, parentCategory: "entertainment" },
    { id: "fashion", name: "الموضة", nameEn: "Fashion", slug: "entertainment/fashion", articlesCount: 112, description: "عالم الموضة والأزياء", isActive: true, icon: "👗", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "entertainment" },

    // Science subcategories
    { id: "physics", name: "الفيزياء", nameEn: "Physics", slug: "science/physics", articlesCount: 78, description: "اكتشافات وأبحاث الفيزياء الحديثة", isActive: true, icon: "⚛️", color: "#3B82F6", createdAt: "2024-01-15", order: 1, parentCategory: "science" },
    { id: "biology", name: "الأحياء", nameEn: "Biology", slug: "science/biology", articlesCount: 92, description: "علوم الأحياء والطب الحيوي", isActive: true, icon: "🧬", color: "#10B981", createdAt: "2024-01-15", order: 2, parentCategory: "science" },
    { id: "chemistry", name: "الكيمياء", nameEn: "Chemistry", slug: "science/chemistry", articlesCount: 65, description: "الأبحاث والاكتشافات الكيميائية", isActive: true, icon: "⚗️", color: "#F59E0B", createdAt: "2024-01-15", order: 3, parentCategory: "science" },
    { id: "space", name: "علوم الفضاء", nameEn: "Space Science", slug: "science/space", articlesCount: 54, description: "استكشاف الفضاء والفلك", isActive: true, icon: "🚀", color: "#8B5CF6", createdAt: "2024-01-15", order: 4, parentCategory: "science" },
    { id: "environment", name: "البيئة", nameEn: "Environment", slug: "science/environment", articlesCount: 87, description: "علوم البيئة والتغير المناخي", isActive: true, icon: "🌍", color: "#059669", createdAt: "2024-01-15", order: 5, parentCategory: "science" },
    { id: "mathematics", name: "الرياضيات", nameEn: "Mathematics", slug: "science/mathematics", articlesCount: 43, description: "النظريات والاكتشافات الرياضية", isActive: true, icon: "📐", color: "#EC4899", createdAt: "2024-01-15", order: 6, parentCategory: "science" },
    { id: "geology", name: "الجيولوجيا", nameEn: "Geology", slug: "science/geology", articlesCount: 56, description: "علوم الأرض والجيولوجيا", isActive: true, icon: "🪨", color: "#06B6D4", createdAt: "2024-01-15", order: 7, parentCategory: "science" },
    { id: "archaeology", name: "الآثار", nameEn: "Archaeology", slug: "science/archaeology", articlesCount: 67, description: "الاكتشافات الأثرية والتاريخية", isActive: true, icon: "🏺", color: "#EF4444", createdAt: "2024-01-15", order: 8, parentCategory: "science" },

    // Health subcategories
    { id: "medicine", name: "الطب", nameEn: "Medicine", slug: "health/medicine", articlesCount: 156, description: "الأخبار الطبية والعلاجات الجديدة", isActive: true, icon: "💊", color: "#EF4444", createdAt: "2024-01-15", order: 1, parentCategory: "health" },
    { id: "nutrition", name: "التغذية", nameEn: "Nutrition", slug: "health/nutrition", articlesCount: 89, description: "نصائح التغذية والحمية الصحية", isActive: true, icon: "🥗", color: "#10B981", createdAt: "2024-01-15", order: 2, parentCategory: "health" },
    { id: "fitness", name: "اللياقة البدنية", nameEn: "Fitness", slug: "health/fitness", articlesCount: 67, description: "التمارين والرياضة والصحة البدنية", isActive: true, icon: "💪", color: "#F59E0B", createdAt: "2024-01-15", order: 3, parentCategory: "health" },
    { id: "mental-health", name: "الصحة النفسية", nameEn: "Mental Health", slug: "health/mental-health", articlesCount: 45, description: "الصحة النفسية والعلاج النفسي", isActive: true, icon: "🧠", color: "#8B5CF6", createdAt: "2024-01-15", order: 4, parentCategory: "health" },
    { id: "pharmacy", name: "الصيدلة", nameEn: "Pharmacy", slug: "health/pharmacy", articlesCount: 78, description: "الأدوية والعقاقير الطبية", isActive: true, icon: "💉", color: "#3B82F6", createdAt: "2024-01-15", order: 5, parentCategory: "health" },
    { id: "dentistry", name: "طب الأسنان", nameEn: "Dentistry", slug: "health/dentistry", articlesCount: 54, description: "صحة الأسنان والعناية الفموية", isActive: true, icon: "🦷", color: "#06B6D4", createdAt: "2024-01-15", order: 6, parentCategory: "health" },
    { id: "surgery", name: "الجراحة", nameEn: "Surgery", slug: "health/surgery", articlesCount: 98, description: "العمليات الجراحية والتطورات الطبية", isActive: true, icon: "🏥", color: "#EC4899", createdAt: "2024-01-15", order: 7, parentCategory: "health" },
    { id: "pediatrics", name: "طب الأطفال", nameEn: "Pediatrics", slug: "health/pediatrics", articlesCount: 76, description: "صحة الأطفال والرعاية الطبية", isActive: true, icon: "👶", color: "#059669", createdAt: "2024-01-15", order: 8, parentCategory: "health" },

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
    { id: "saudi-tourism", name: "السياحة", nameEn: "Tourism", slug: "countries/saudi-arabia/tourism", articlesCount: 65, description: "السياحة والآثار والمواقع التراثية", isActive: true, icon: "🏰", color: "#06B6D4", createdAt: "2024-01-15", order: 8, parentCategory: "saudi-arabia" }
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
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">اختر الصفحة لإدارة تصنيفاتها</h2>
            <button 
              onClick={() => {
                const slug = pageInfo[selectedPage as keyof typeof pageInfo]?.slug;
                window.open(slug ? `/${slug}` : '/', '_blank');
              }}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
            >
              <Eye className="h-4 w-4 ml-2" />
              معاينة
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Category Pages Dropdown */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">الصفحات الرئيسية</label>
              <select
                value={selectedPage}
                onChange={(e) => setSelectedPage(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
              >
                <optgroup label="صفحات المحتوى">
                  {Object.entries(pageInfo).filter(([key]) => 
                    ['news', 'business', 'sports', 'technology', 'entertainment', 'science', 'health', 'culture', 'religion'].includes(key)
                  ).map(([key, page]) => {
                    const categoryCount = allCategories.filter(cat => cat.parentCategory === key).length;
                    return (
                      <option key={key} value={key}>
                        {page.name} ({categoryCount || 0} تصنيف)
                      </option>
                    );
                  })}
                </optgroup>
              </select>
            </div>

            {/* Countries Dropdown */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">الدول العربية</label>
              <select
                value={selectedPage}
                onChange={(e) => setSelectedPage(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
              >
                <optgroup label="دول الخليج العربي">
                  {Object.entries(pageInfo).filter(([key]) => 
                    ['saudi-arabia', 'uae', 'qatar', 'kuwait', 'bahrain', 'oman'].includes(key)
                  ).map(([key, page]) => {
                    const categoryCount = allCategories.filter(cat => cat.parentCategory === key).length;
                    return (
                      <option key={key} value={key}>
                        {page.name} ({categoryCount || 0} تصنيف)
                      </option>
                    );
                  })}
                </optgroup>
                <optgroup label="بلاد الشام">
                  {Object.entries(pageInfo).filter(([key]) => 
                    ['jordan', 'lebanon', 'syria', 'palestine'].includes(key)
                  ).map(([key, page]) => {
                    const categoryCount = allCategories.filter(cat => cat.parentCategory === key).length;
                    return (
                      <option key={key} value={key}>
                        {page.name} ({categoryCount || 0} تصنيف)
                      </option>
                    );
                  })}
                </optgroup>
                <optgroup label="شمال أفريقيا">
                  {Object.entries(pageInfo).filter(([key]) => 
                    ['egypt', 'libya', 'tunisia', 'algeria', 'morocco'].includes(key)
                  ).map(([key, page]) => {
                    const categoryCount = allCategories.filter(cat => cat.parentCategory === key).length;
                    return (
                      <option key={key} value={key}>
                        {page.name} ({categoryCount || 0} تصنيف)
                      </option>
                    );
                  })}
                </optgroup>
                <optgroup label="الشرق الأوسط وأفريقيا">
                  {Object.entries(pageInfo).filter(([key]) => 
                    ['iraq', 'yemen', 'sudan', 'somalia', 'djibouti', 'comoros', 'mauritania'].includes(key)
                  ).map(([key, page]) => {
                    const categoryCount = allCategories.filter(cat => cat.parentCategory === key).length;
                    return (
                      <option key={key} value={key}>
                        {page.name} ({categoryCount || 0} تصنيف)
                      </option>
                    );
                  })}
                </optgroup>
              </select>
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