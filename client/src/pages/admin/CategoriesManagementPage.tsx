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
  const [selectedPage, setSelectedPage] = useState("business");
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
    // Business subcategories
    {
      id: "markets",
      name: "الأسواق المالية",
      nameEn: "Finance Market",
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
      order: 6,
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
    
    // Sports subcategories
    {
      id: "football",
      name: "كرة القدم",
      nameEn: "Football",
      slug: "sports/football",
      articlesCount: 234,
      description: "أخبار كرة القدم المحلية والعالمية",
      isActive: true,
      icon: "⚽",
      color: "#10B981",
      createdAt: "2024-01-15",
      order: 1,
      parentCategory: "sports"
    },
    {
      id: "basketball",
      name: "كرة السلة",
      nameEn: "Basketball",
      slug: "sports/basketball",
      articlesCount: 89,
      description: "أخبار كرة السلة العربية والعالمية",
      isActive: true,
      icon: "🏀",
      color: "#F59E0B",
      createdAt: "2024-01-15",
      order: 2,
      parentCategory: "sports"
    },
    {
      id: "tennis",
      name: "التنس",
      nameEn: "Tennis",
      slug: "sports/tennis",
      articlesCount: 67,
      description: "بطولات التنس والأخبار الرياضية",
      isActive: true,
      icon: "🎾",
      color: "#EF4444",
      createdAt: "2024-01-15",
      order: 3,
      parentCategory: "sports"
    },
    {
      id: "olympics",
      name: "الألعاب الأولمبية",
      nameEn: "Olympics",
      slug: "sports/olympics",
      articlesCount: 45,
      description: "أخبار الألعاب الأولمبية والرياضات المختلفة",
      isActive: true,
      icon: "🏅",
      color: "#8B5CF6",
      createdAt: "2024-01-15",
      order: 4,
      parentCategory: "sports"
    },
    
    // Technology subcategories
    {
      id: "ai",
      name: "الذكاء الاصطناعي",
      nameEn: "Artificial Intelligence",
      slug: "technology/ai",
      articlesCount: 156,
      description: "أحدث تطورات الذكاء الاصطناعي والتعلم الآلي",
      isActive: true,
      icon: "🤖",
      color: "#3B82F6",
      createdAt: "2024-01-15",
      order: 1,
      parentCategory: "technology"
    },
    {
      id: "mobile",
      name: "الهواتف الذكية",
      nameEn: "Mobile Technology",
      slug: "technology/mobile",
      articlesCount: 198,
      description: "أخبار الهواتف الذكية والتطبيقات",
      isActive: true,
      icon: "📱",
      color: "#10B981",
      createdAt: "2024-01-15",
      order: 2,
      parentCategory: "technology"
    },
    {
      id: "software",
      name: "البرمجيات",
      nameEn: "Software",
      slug: "technology/software",
      articlesCount: 134,
      description: "تطوير البرمجيات والتطبيقات الجديدة",
      isActive: true,
      icon: "💻",
      color: "#F59E0B",
      createdAt: "2024-01-15",
      order: 3,
      parentCategory: "technology"
    },
    {
      id: "cybersecurity",
      name: "الأمن السيبراني",
      nameEn: "Cybersecurity",
      slug: "technology/cybersecurity",
      articlesCount: 87,
      description: "أخبار الأمن السيبراني وحماية البيانات",
      isActive: true,
      icon: "🔒",
      color: "#EF4444",
      createdAt: "2024-01-15",
      order: 4,
      parentCategory: "technology"
    },

    // Entertainment subcategories
    {
      id: "movies",
      name: "السينما",
      nameEn: "Movies",
      slug: "entertainment/movies",
      articlesCount: 189,
      description: "أحدث الأفلام العربية والعالمية",
      isActive: true,
      icon: "🎬",
      color: "#EC4899",
      createdAt: "2024-01-15",
      order: 1,
      parentCategory: "entertainment"
    },
    {
      id: "music",
      name: "الموسيقى",
      nameEn: "Music",
      slug: "entertainment/music",
      articlesCount: 145,
      description: "أخبار الموسيقى والمطربين العرب",
      isActive: true,
      icon: "🎵",
      color: "#8B5CF6",
      createdAt: "2024-01-15",
      order: 2,
      parentCategory: "entertainment"
    },
    {
      id: "tv-shows",
      name: "المسلسلات",
      nameEn: "TV Shows",
      slug: "entertainment/tv-shows",
      articlesCount: 167,
      description: "المسلسلات العربية والأجنبية",
      isActive: true,
      icon: "📺",
      color: "#06B6D4",
      createdAt: "2024-01-15",
      order: 3,
      parentCategory: "entertainment"
    },
    {
      id: "celebrities",
      name: "المشاهير",
      nameEn: "Celebrities",
      slug: "entertainment/celebrities",
      articlesCount: 234,
      description: "أخبار المشاهير والنجوم العرب",
      isActive: true,
      icon: "⭐",
      color: "#F59E0B",
      createdAt: "2024-01-15",
      order: 4,
      parentCategory: "entertainment"
    }
  ]);

  // Filter categories based on selected page
  const categories = allCategories.filter(cat => cat.parentCategory === selectedPage);

  const pageInfo = {
    business: { name: "الأعمال", slug: "business", icon: "💼" },
    sports: { name: "الرياضة", slug: "sports", icon: "⚽" },
    technology: { name: "التكنولوجيا", slug: "technology", icon: "💻" },
    entertainment: { name: "الترفيه", slug: "entertainment", icon: "🎬" },
    science: { name: "العلوم", slug: "science", icon: "🔬" },
    health: { name: "الصحة", slug: "health", icon: "🏥" },
    culture: { name: "الثقافة", slug: "culture", icon: "🎭" },
    religion: { name: "الدين", slug: "religion", icon: "🕌" }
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
          <div className="flex gap-3">
            <button 
              onClick={() => window.open(`/${pageInfo[selectedPage as keyof typeof pageInfo]?.slug}`, '_blank')}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
            >
              <ExternalLink className="h-4 w-4 ml-2" />
              معاينة الصفحة
            </button>
            <button 
              onClick={handleAddNewCategory}
              className="bg-[#EC4E20] text-white px-6 py-2 rounded-lg hover:bg-[#FF9505] transition-colors flex items-center"
            >
              <Plus className="h-4 w-4 ml-2" />
              إضافة تصنيف جديد
            </button>
          </div>
        </div>

        {/* Page Selector */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">اختر الصفحة لإدارة تصنيفاتها</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
            {Object.entries(pageInfo).map(([key, page]) => (
              <button
                key={key}
                onClick={() => setSelectedPage(key)}
                className={`p-4 rounded-lg border-2 transition-all ${
                  selectedPage === key
                    ? 'border-[#EC4E20] bg-[#EC4E20] bg-opacity-10 text-[#EC4E20]'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700'
                }`}
              >
                <div className="text-2xl mb-2">{page.icon}</div>
                <div className="text-sm font-medium">{page.name}</div>
                <div className="text-xs text-gray-500 mt-1">
                  ({allCategories.filter(cat => cat.parentCategory === key).length} تصنيف)
                </div>
              </button>
            ))}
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