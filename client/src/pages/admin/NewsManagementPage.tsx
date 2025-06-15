import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { Search, Filter, Plus, Edit, Trash2, Eye, Calendar, Tag } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LoadingSpinner } from "../../components/LoadingSpinner";

export default function NewsManagementPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedArticles, setSelectedArticles] = useState<number[]>([]);

  const { data: allNews = [], isLoading } = useQuery({
    queryKey: ['/api/news'],
  });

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
    if (selectedArticles.length === allNews.length) {
      setSelectedArticles([]);
    } else {
      setSelectedArticles(allNews.map((article: any) => article.id));
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  // Filter news based on search and filters
  const filteredNews = (allNews as any[]).filter((article: any) => {
    const matchesSearch = article.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         article.source?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === "all" || article.categoryId?.toString() === filterCategory;
    const matchesStatus = filterStatus === "all" || article.isActive === (filterStatus === "active");
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <AdminDashboard>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">إدارة الأخبار</h1>
          <button
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
            onClick={() => console.log('إضافة مقال جديد')}
          >
            <Plus className="w-4 h-4" />
            إضافة مقال
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute right-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="البحث في الأخبار..."
                className="w-full pr-10 pl-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <select
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="all">جميع الفئات</option>
              <option value="1">أخبار عامة</option>
              <option value="2">رياضة</option>
              <option value="3">تكنولوجيا</option>
              <option value="4">أعمال</option>
            </select>
            
            <select
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">جميع الحالات</option>
              <option value="active">نشط</option>
              <option value="inactive">غير نشط</option>
            </select>
            
            <button
              className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 flex items-center gap-2"
              onClick={() => {
                setSearchTerm("");
                setFilterCategory("all");
                setFilterStatus("all");
              }}
            >
              <Filter className="w-4 h-4" />
              إعادة تعيين
            </button>
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedArticles.length > 0 && (
          <div className="bg-blue-50 p-4 rounded-lg flex items-center justify-between">
            <span className="text-blue-800">{selectedArticles.length} مقال محدد</span>
            <div className="flex gap-2">
              <button
                onClick={handlePublishSelected}
                className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
              >
                نشر
              </button>
              <button
                onClick={handleArchiveSelected}
                className="bg-yellow-600 text-white px-3 py-1 rounded text-sm hover:bg-yellow-700"
              >
                أرشفة
              </button>
              <button
                onClick={handleDeleteSelected}
                className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
              >
                حذف
              </button>
            </div>
          </div>
        )}

        {/* News Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    <input
                      type="checkbox"
                      checked={selectedArticles.length === filteredNews.length && filteredNews.length > 0}
                      onChange={handleSelectAll}
                      className="rounded border-gray-300"
                    />
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">العنوان</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">المصدر</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">تاريخ النشر</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الحالة</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredNews.map((article: any) => (
                  <tr key={article.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedArticles.includes(article.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedArticles([...selectedArticles, article.id]);
                          } else {
                            setSelectedArticles(selectedArticles.filter(id => id !== article.id));
                          }
                        }}
                        className="rounded border-gray-300"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        {article.imageUrl && (
                          <img
                            src={article.imageUrl}
                            alt=""
                            className="w-12 h-8 object-cover rounded ml-4"
                          />
                        )}
                        <div>
                          <div className="text-sm font-medium text-gray-900 max-w-xs truncate">
                            {article.title}
                          </div>
                          <div className="text-sm text-gray-500 max-w-xs truncate">
                            {article.excerpt}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{article.source}</div>
                      <a
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:text-blue-800 truncate block max-w-xs"
                      >
                        الرابط الأصلي
                      </a>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {new Date(article.publishedAt).toLocaleDateString('ar-SA')}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        article.isActive 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {article.isActive ? 'نشط' : 'غير نشط'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleViewArticle(article.id)}
                          className="text-blue-600 hover:text-blue-900"
                          title="عرض"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEditArticle(article.id)}
                          className="text-green-600 hover:text-green-900"
                          title="تعديل"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteArticle(article.id)}
                          className="text-red-600 hover:text-red-900"
                          title="حذف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {filteredNews.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">لا توجد أخبار متطابقة مع البحث</p>
            </div>
          )}
        </div>

        {/* Pagination */}
        <div className="bg-white px-6 py-3 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              عرض <span className="font-medium">{Math.min(filteredNews.length, 10)}</span> من <span className="font-medium">{filteredNews.length}</span> نتيجة
            </div>
            <div className="flex gap-2">
              <button className="px-3 py-1 border border-gray-300 rounded text-sm hover:bg-gray-50">
                السابق
              </button>
              <button className="px-3 py-1 bg-blue-600 text-white rounded text-sm">
                1
              </button>
              <button className="px-3 py-1 border border-gray-300 rounded text-sm hover:bg-gray-50">
                التالي
              </button>
            </div>
          </div>
        </div>
      </div>
    </AdminDashboard>
  );
}