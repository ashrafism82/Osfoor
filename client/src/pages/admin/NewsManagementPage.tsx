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
    if (selectedArticles.length === aggregatedNews.length) {
      setSelectedArticles([]);
    } else {
      setSelectedArticles(aggregatedNews.map(article => article.id));
    }
  };

  const aggregatedNews = [
    {
      id: 1,
      title: "قمة عربية تناقش التحديات الاقتصادية في المنطقة",
      category: "أخبار عاجلة",
      source: "الجزيرة نت",
      sourceUrl: "https://aljazeera.net",
      status: "تم التجميع",
      publishDate: "20/01/2024",
      views: "25.3K",
      originalLink: "https://aljazeera.net/news/2024/01/20/arab-summit-economic-challenges",
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=100&h=60&fit=crop"
    },
    {
      id: 2,
      title: "الأهلي يفوز في مباراة حاسمة ويتأهل للنهائي",
      category: "رياضة",
      source: "بي إن سبورتس",
      sourceUrl: "https://beinsports.com",
      status: "تم التجميع",
      publishDate: "19/01/2024",
      views: "18.7K",
      originalLink: "https://beinsports.com/sports/2024/01/19/ahly-wins-semifinal",
      image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=100&h=60&fit=crop"
    },
    {
      id: 3,
      title: "إطلاق هاتف ذكي جديد بتقنيات متطورة في الأسواق العربية",
      category: "تكنولوجيا",
      source: "تك عربي",
      sourceUrl: "https://techarabi.net",
      status: "تم التجميع",
      publishDate: "18/01/2024",
      views: "12.1K",
      originalLink: "https://techarabi.net/technology/2024/01/18/new-smartphone-launch",
      image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=100&h=60&fit=crop"
    },
    {
      id: 4,
      title: "فيلم عربي جديد يحصد جوائز في مهرجان كان",
      category: "ترفيه",
      source: "العربية",
      sourceUrl: "https://alarabiya.net",
      status: "تم التجميع",
      publishDate: "17/01/2024",
      views: "9.8K",
      originalLink: "https://alarabiya.net/entertainment/2024/01/17/arab-film-cannes-awards",
      image: "https://images.unsplash.com/photo-1489599188679-33dc6d48b9bb?w=100&h=60&fit=crop"
    },
    {
      id: 5,
      title: "أسواق الأسهم العربية تحقق مكاسب قوية",
      category: "أعمال",
      source: "الشرق الأوسط",
      sourceUrl: "https://aawsat.com",
      status: "تم التجميع",
      publishDate: "16/01/2024",
      views: "14.2K",
      originalLink: "https://aawsat.com/business/2024/01/16/arab-stock-markets-gains",
      image: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=100&h=60&fit=crop"
    },
    {
      id: 6,
      title: "دعوة لتعزيز التسامح والحوار بين الثقافات",
      category: "دين",
      source: "الأزهر الشريف",
      sourceUrl: "https://azhar.eg",
      status: "تم التجميع",
      publishDate: "15/01/2024",
      views: "11.5K",
      originalLink: "https://azhar.eg/religion/2024/01/15/tolerance-dialogue",
      image: "https://images.unsplash.com/photo-1564769625287-0e21da67e0b1?w=100&h=60&fit=crop"
    },
    {
      id: 7,
      title: "اكتشاف جديد في علم الفيزياء يثير اهتمام العلماء",
      category: "علوم",
      source: "مجلة العلوم",
      sourceUrl: "https://sciencemag.org",
      status: "تم التجميع",
      publishDate: "14/01/2024",
      views: "8.9K",
      originalLink: "https://sciencemag.org/science/2024/01/14/physics-discovery",
      image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=100&h=60&fit=crop"
    },
    {
      id: 8,
      title: "اكتشافات طبية جديدة في علاج السرطان",
      category: "صحة",
      source: "BBC العربية",
      sourceUrl: "https://bbc.com/arabic",
      status: "تم التجميع",
      publishDate: "13/01/2024",
      views: "19.3K",
      originalLink: "https://bbc.com/arabic/health/2024/01/13/cancer-treatment-breakthrough",
      image: "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=100&h=60&fit=crop"
    },
    {
      id: 9,
      title: "معرض الفنون المعاصرة يفتتح أبوابه في دبي",
      category: "ثقافة",
      source: "الإمارات اليوم",
      sourceUrl: "https://emaratalyoum.com",
      status: "تم التجميع",
      publishDate: "12/01/2024",
      views: "7.6K",
      originalLink: "https://emaratalyoum.com/culture/2024/01/12/contemporary-art-exhibition-dubai",
      image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=100&h=60&fit=crop"
    }
  ];

  const categories = ["all", "أخبار عاجلة", "رياضة", "تكنولوجيا", "ترفيه", "أعمال", "دين", "علوم", "صحة", "ثقافة"];
  const statuses = ["all", "تم التجميع", "قيد المعالجة", "خطأ في التجميع"];

  const filteredArticles = aggregatedNews.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         article.source.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === "all" || article.category === filterCategory;
    const matchesStatus = filterStatus === "all" || article.status === filterStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <AdminDashboard>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">إدارة مصادر الأخبار</h1>
            <p className="text-sm text-gray-600 mt-1">الأخبار المجمعة من المصادر العربية الموثوقة مع روابط للمقالات الأصلية</p>
          </div>
          <div className="flex space-x-3 space-x-reverse">
            <button className="bg-[#EC4E20] text-white px-4 py-2 rounded-lg hover:bg-[#FF9505] transition-colors flex items-center">
              <Plus className="h-4 w-4 ml-2" />
              إضافة مصدر جديد
            </button>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
              تحديث المحتوى
            </button>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="البحث في الأخبار المجمعة والمصادر..."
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
                    article.status === 'تم التجميع' ? 'bg-green-100 text-green-800' :
                    article.status === 'قيد المعالجة' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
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
                  <a 
                    href={article.sourceUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800"
                  >
                    المصدر: {article.source}
                  </a>
                  <span className="flex items-center">
                    <Calendar className="h-3 w-3 ml-1" />
                    {article.publishDate}
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">{article.views} مشاهدة</span>
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <a 
                      href={article.originalLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800"
                      title="المقال الأصلي"
                    >
                      <Eye className="h-4 w-4" />
                    </a>
                    <button 
                      onClick={() => handleEditArticle(article.id)}
                      className="text-yellow-600 hover:text-yellow-800"
                      title="تعديل إعدادات التجميع"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteArticle(article.id)}
                      className="text-red-600 hover:text-red-800"
                      title="إزالة من التجميع"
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
                checked={selectedArticles.length === aggregatedNews.length}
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
                عرض المحدد
              </button>
              <button 
                onClick={handleArchiveSelected}
                disabled={selectedArticles.length === 0}
                className="px-3 py-1 bg-yellow-600 text-white rounded text-sm hover:bg-yellow-700 disabled:opacity-50"
              >
                إعادة تجميع المحدد
              </button>
              <button 
                onClick={handleDeleteSelected}
                disabled={selectedArticles.length === 0}
                className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 disabled:opacity-50"
              >
                إزالة المحدد
              </button>
            </div>
          </div>
        </div>
      </div>
    </AdminDashboard>
  );
}