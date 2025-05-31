import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { Search, Plus, Edit, Trash2, Eye, Tag } from "lucide-react";
import { useState } from "react";

export default function CategoriesManagementPage() {
  const [searchTerm, setSearchTerm] = useState("");

  // Button handlers
  const handleEditCategory = (categoryId: number) => {
    console.log('تعديل التصنيف:', categoryId);
  };

  const handleDeleteCategory = (categoryId: number) => {
    if (confirm('هل تريد حذف هذا التصنيف؟')) {
      console.log('حذف التصنيف:', categoryId);
    }
  };

  const handleViewCategory = (categoryId: number) => {
    console.log('عرض التصنيف:', categoryId);
  };

  const categories = [
    {
      id: 1,
      name: "تكنولوجيا",
      nameAr: "تكنولوجيا",
      articlesCount: 145,
      description: "أخبار التكنولوجيا والابتكار",
      status: "نشط",
      icon: "💻",
      color: "#3B82F6"
    },
    {
      id: 2,
      name: "رياضة",
      nameAr: "رياضة", 
      articlesCount: 289,
      description: "الأخبار الرياضية والبطولات",
      status: "نشط",
      icon: "⚽",
      color: "#10B981"
    },
    {
      id: 3,
      name: "أعمال",
      nameAr: "أعمال",
      articlesCount: 167,
      description: "أخبار الاقتصاد والأعمال",
      status: "نشط",
      icon: "💼",
      color: "#F59E0B"
    },
    {
      id: 4,
      name: "صحة",
      nameAr: "صحة",
      articlesCount: 98,
      description: "الأخبار الطبية والصحية",
      status: "نشط",
      icon: "🏥",
      color: "#EF4444"
    },
    {
      id: 5,
      name: "ثقافة",
      nameAr: "ثقافة",
      articlesCount: 76,
      description: "الأخبار الثقافية والفنية",
      status: "نشط",
      icon: "🎭",
      color: "#8B5CF6"
    },
    {
      id: 6,
      name: "علوم",
      nameAr: "علوم",
      articlesCount: 54,
      description: "الاكتشافات والأبحاث العلمية",
      status: "مسودة",
      icon: "🔬",
      color: "#06B6D4"
    }
  ];

  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    category.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminDashboard>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">إدارة الفئات</h1>
          <button className="bg-[#EC4E20] text-white px-4 py-2 rounded-lg hover:bg-[#FF9505] transition-colors flex items-center">
            <Plus className="h-4 w-4 ml-2" />
            إضافة فئة جديدة
          </button>
        </div>

        {/* Search */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="البحث في الفئات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-10 pl-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
            />
          </div>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCategories.map((category) => (
            <div key={category.id} className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div 
                className="h-24 rounded-t-lg flex items-center justify-center text-4xl"
                style={{ backgroundColor: category.color + '20' }}
              >
                <span>{category.icon}</span>
              </div>
              
              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-bold text-gray-900">{category.name}</h3>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    category.status === 'نشط' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {category.status}
                  </span>
                </div>
                
                <p className="text-sm text-gray-600 mb-4">{category.description}</p>
                
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center text-sm text-gray-500">
                    <Tag className="h-4 w-4 ml-1" />
                    {category.articlesCount} مقال
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 space-x-reverse">
                  <button 
                    onClick={() => handleViewCategory(category.id)}
                    className="flex-1 bg-blue-600 text-white py-2 px-3 rounded text-sm hover:bg-blue-700 transition-colors flex items-center justify-center"
                  >
                    <Eye className="h-4 w-4 ml-1" />
                    عرض
                  </button>
                  <button 
                    onClick={() => handleEditCategory(category.id)}
                    className="flex-1 bg-yellow-600 text-white py-2 px-3 rounded text-sm hover:bg-yellow-700 transition-colors flex items-center justify-center"
                  >
                    <Edit className="h-4 w-4 ml-1" />
                    تعديل
                  </button>
                  <button 
                    onClick={() => handleDeleteCategory(category.id)}
                    className="bg-red-600 text-white py-2 px-3 rounded text-sm hover:bg-red-700 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Category Statistics */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">إحصائيات الفئات</h2>
          <div className="space-y-4">
            {categories.map((category) => (
              <div key={category.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div 
                    className="w-4 h-4 rounded ml-3"
                    style={{ backgroundColor: category.color }}
                  ></div>
                  <span className="text-sm font-medium text-gray-900">{category.name}</span>
                </div>
                <div className="flex items-center space-x-4 space-x-reverse">
                  <span className="text-sm text-gray-600">{category.articlesCount} مقال</span>
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div 
                      className="h-2 rounded-full"
                      style={{ 
                        backgroundColor: category.color,
                        width: `${(category.articlesCount / Math.max(...categories.map(c => c.articlesCount))) * 100}%`
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminDashboard>
  );
}