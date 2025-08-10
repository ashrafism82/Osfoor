import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, Calendar, Globe, User, Clock } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { trackEvent } from "@/lib/analytics";

interface SearchResult {
  id: number;
  title: string;
  excerpt: string;
  url: string;
  source: string;
  publishedAt: string;
  imageUrl?: string;
  categoryName?: string;
  subcategoryName?: string;
  countryName?: string;
  isTranslated?: boolean;
}

export default function SearchResultsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("relevance");
  const [filterBy, setFilterBy] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  // Get search query from URL
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const query = urlParams.get('q');
    if (query) {
      setSearchQuery(query);
      trackEvent('search_performed', 'search', query);
    }
  }, []);

  // Fetch search results
  const { data: searchResults, isLoading, error } = useQuery<{
    results: SearchResult[];
    total: number;
    page: number;
    totalPages: number;
  }>({
    queryKey: [`/api/search?q=${encodeURIComponent(searchQuery)}&sortBy=${sortBy}&filterBy=${filterBy}&page=${currentPage}`],
    enabled: !!searchQuery,
    staleTime: 60000, // Cache for 1 minute
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const newUrl = `/search?q=${encodeURIComponent(searchQuery.trim())}`;
      window.history.pushState({}, '', newUrl);
      setCurrentPage(1);
      trackEvent('search_submit', 'search_page', searchQuery.trim());
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen" dir="rtl">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Search Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6 text-right">
            البحث في عصفور
          </h1>
          
          {/* Search Form */}
          <form onSubmit={handleSearch} className="mb-6">
            <div className="relative">
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن الأخبار والمقالات..."
                className="w-full pr-12 text-right"
              />
              <Button
                type="submit"
                size="icon"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-[#EC4E20] hover:bg-[#FF9505]"
              >
                <Search className="h-4 w-4" />
              </Button>
            </div>
          </form>

          {/* Filters */}
          <div className="flex flex-wrap gap-4 mb-6">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="ترتيب حسب" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="relevance">الأكثر صلة</SelectItem>
                <SelectItem value="date">الأحدث</SelectItem>
                <SelectItem value="source">المصدر</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterBy} onValueChange={setFilterBy}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="تصفية حسب" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع النتائج</SelectItem>
                <SelectItem value="news">أخبار</SelectItem>
                <SelectItem value="articles">مقالات</SelectItem>
                <SelectItem value="translated">مترجم</SelectItem>
                <SelectItem value="arabic">عربي</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#EC4E20]"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">جاري البحث...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <Card className="mb-8 border-red-200 bg-red-50 dark:bg-red-900/20">
            <CardContent className="p-6">
              <div className="text-red-600 dark:text-red-400 text-center">
                <p className="text-lg font-semibold mb-2">خطأ في البحث</p>
                <p>عذراً، حدث خطأ أثناء البحث. يرجى المحاولة مرة أخرى.</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {searchResults && (
          <>
            {/* Results Summary */}
            <div className="mb-6 text-right">
              <p className="text-gray-600 dark:text-gray-400">
                تم العثور على {searchResults.total} نتيجة لـ "{searchQuery}"
              </p>
            </div>

            {/* Results List */}
            {searchResults.results.length > 0 ? (
              <div className="space-y-6">
                {searchResults.results.map((result) => (
                  <Card key={result.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex gap-4">
                        {/* Image */}
                        {result.imageUrl && (
                          <img
                            src={result.imageUrl}
                            alt={result.title}
                            className="w-24 h-24 object-cover rounded-lg flex-shrink-0"
                          />
                        )}

                        {/* Content */}
                        <div className="flex-1 text-right">
                          {/* Title */}
                          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 hover:text-[#EC4E20] transition-colors">
                            <a href={result.url} target="_blank" rel="noopener noreferrer">
                              {result.title}
                            </a>
                          </h3>

                          {/* Excerpt */}
                          <p className="text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                            {result.excerpt}
                          </p>

                          {/* Metadata */}
                          <div className="flex flex-wrap gap-3 items-center text-sm text-gray-500 dark:text-gray-400">
                            <div className="flex items-center gap-1">
                              <Globe className="h-4 w-4" />
                              <span>{result.source}</span>
                            </div>

                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              <span>{formatDate(result.publishedAt)}</span>
                            </div>

                            {result.categoryName && (
                              <Badge variant="secondary" className="text-xs">
                                {result.categoryName}
                              </Badge>
                            )}

                            {result.subcategoryName && (
                              <Badge variant="outline" className="text-xs">
                                {result.subcategoryName}
                              </Badge>
                            )}

                            {result.countryName && (
                              <Badge variant="outline" className="text-xs">
                                {result.countryName}
                              </Badge>
                            )}

                            {result.isTranslated && (
                              <Badge className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                مترجم
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="text-center py-12">
                <CardContent>
                  <div className="text-gray-600 dark:text-gray-400">
                    <Search className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                    <h3 className="text-lg font-semibold mb-2">لا توجد نتائج</h3>
                    <p>عذراً، لم نجد أي نتائج تطابق بحثك. جرب كلمات مختلفة أو أقل تحديداً.</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Pagination */}
            {searchResults.totalPages > 1 && (
              <div className="mt-8 flex justify-center gap-2">
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  السابق
                </Button>
                
                <span className="flex items-center px-4 py-2 text-sm">
                  الصفحة {currentPage} من {searchResults.totalPages}
                </span>
                
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(prev => Math.min(searchResults.totalPages, prev + 1))}
                  disabled={currentPage === searchResults.totalPages}
                >
                  التالي
                </Button>
              </div>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}