import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { Search, Filter, Plus, Edit, Trash2, Eye, Calendar, Tag } from "lucide-react";
import { useState } from "react";

export default function NewsManagementPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedArticles, setSelectedArticles] = useState<number[]>([]);

  // Button handlers
  const handleEditArticle = (articleId: number) => {
    console.log('تعديل المقال:', articleId);
  };

  const handleDeleteArticle = (articleId: number) => {
    if (confirm('هل تريد حذف هذا المقال؟')) {
      console.log('حذف المقال:', articleId);
    }
  };

  const handleViewArticle = (articleId: number) => {
    console.log('عرض المقال:', articleId);
  };

  const handlePublishSelected = () => {
    if (selectedArticles.length > 0) {
      console.log('نشر المقالات المحددة:', selectedArticles);
    }
  };

  const handleArchiveSelected = () => {
    if (selectedArticles.length > 0) {
      console.log('أرشفة المقالات المحددة:', selectedArticles);
    }
  };

  const handleDeleteSelected = () => {
    if (selectedArticles.length > 0 && confirm('هل تريد حذف المقالات المحددة؟')) {
      console.log('حذف المقالات المحددة:', selectedArticles);
    }
  };

  const handleSelectAll = () => {
    if (selectedArticles.length === articles.length) {
      setSelectedArticles([]);
    } else {
      setSelectedArticles(articles.map(article => article.id));
    }
  };

  const articles = [
    {
      id: 1,
      title: "تطورات جديدة في قطاع التكنولوجيا المالية",
      category: "تكنولوجيا",
      author: "سارة أحمد",
      status: "منشور",
      publishDate: "20/01/2024",
      views: "12.5K",
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=100&h=60&fit=crop"
    },
    {
      id: 2,
      title: "البطولة العربية لكرة القدم تشهد منافسة قوية",
      category: "رياضة",
      author: "محمد علي",
      status: "مسودة",
      publishDate: "19/01/2024",
      views: "8.7K",
      image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=100&h=60&fit=crop"
    },
    {
      id: 3,
      title: "اكتشافات طبية جديدة في علاج السرطان",
      category: "صحة",
      author: "د. فاطمة سالم",
      status: "قيد المراجعة",
      publishDate: "18/01/2024",
      views: "15.2K",
      image: "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=100&h=60&fit=crop"
    },
    {
      id: 4,
      title: "أسواق الأسهم العربية تحقق مكاسب قوية",
      category: "أعمال",
      author: "خالد يوسف",
      status: "منشور",
      publishDate: "17/01/2024",
      views: "9.8K",
      image: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=100&h=60&fit=crop"
    },
    {
      id: 5,
      title: "معرض الفنون المعاصرة يفتتح أبوابه في دبي",
      category: "ثقافة",
      author: "أميرة محمد",
      status: "منشور",
      publishDate: "16/01/2024",
      views: "6.4K",
      image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=100&h=60&fit=crop"
    }
  ];

  const categories = ["all", "تكنولوجيا", "رياضة", "صحة", "أعمال", "ثقافة"];
  const statuses = ["all", "منشور", "مسودة", "قيد المراجعة"];

  const filteredArticles = articles.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         article.author.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === "all" || article.category === filterCategory;
    const matchesStatus = filterStatus === "all" || article.status === filterStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <AdminDashboard>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">إدارة الأخبار</h1>
          <button className="bg-[#EC4E20] text-white px-4 py-2 rounded-lg hover:bg-[#FF9505] transition-colors flex items-center">
            <Plus className="h-4 w-4 ml-2" />
            إضافة مقال جديد
          </button>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="البحث في المقالات..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pr-10 pl-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
              />
            </div>
            <div className="flex items-center space-x-3 space-x-reverse">
              <Filter className="text-gray-400 h-4 w-4" />
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
              >
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category === "all" ? "جميع الفئات" : category}
                  </option>
                ))}
              </select>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
              >
                {statuses.map(status => (
                  <option key={status} value={status}>
                    {status === "all" ? "جميع الحالات" : status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredArticles.map((article) => (
            <div key={article.id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
              <img 
                src={article.image} 
                alt={article.title}
                className="w-full h-40 object-cover"
              />
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    article.status === 'منشور' ? 'bg-green-100 text-green-800' :
                    article.status === 'مسودة' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {article.status}
                  </span>
                  <span className="text-xs text-gray-500 flex items-center">
                    <Tag className="h-3 w-3 ml-1" />
                    {article.category}
                  </span>
                </div>
                
                <h3 className="text-sm font-bold text-gray-900 mb-2 line-clamp-2">
                  {article.title}
                </h3>
                
                <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                  <span>بواسطة {article.author}</span>
                  <span className="flex items-center">
                    <Calendar className="h-3 w-3 ml-1" />
                    {article.publishDate}
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">{article.views} مشاهدة</span>
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <button 
                      onClick={() => handleViewArticle(article.id)}
                      className="text-blue-600 hover:text-blue-800"
                      title="عرض المقال"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button 
                      onClick={() => handleEditArticle(article.id)}
                      className="text-yellow-600 hover:text-yellow-800"
                      title="تعديل المقال"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteArticle(article.id)}
                      className="text-red-600 hover:text-red-800"
                      title="حذف المقال"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bulk Actions */}
        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 space-x-reverse">
              <input 
                type="checkbox" 
                className="rounded"
                checked={selectedArticles.length === articles.length}
                onChange={handleSelectAll}
              />
              <span className="text-sm text-gray-600">تحديد الكل</span>
            </div>
            <div className="flex items-center space-x-2 space-x-reverse">
              <button 
                onClick={handlePublishSelected}
                disabled={selectedArticles.length === 0}
                className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 disabled:opacity-50"
              >
                نشر المحدد
              </button>
              <button 
                onClick={handleArchiveSelected}
                disabled={selectedArticles.length === 0}
                className="px-3 py-1 bg-yellow-600 text-white rounded text-sm hover:bg-yellow-700 disabled:opacity-50"
              >
                أرشفة المحدد
              </button>
              <button 
                onClick={handleDeleteSelected}
                disabled={selectedArticles.length === 0}
                className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 disabled:opacity-50"
              >
                حذف المحدد
              </button>
            </div>
          </div>
        </div>
      </div>
    </AdminDashboard>
  );
}