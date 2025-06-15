import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { SignInModal } from "../components/SignInModal";
import { useState } from "react";
import { Star, Tag, Clock, Eye, Share2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { LoadingSpinner } from "../components/LoadingSpinner";

export default function SponsoredPage() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  
  const { data: allNews = [], isLoading } = useQuery({
    queryKey: ['/api/news'],
  });

  // Filter news for Sponsored category
  const sponsoredNews = (allNews as any[]).filter(article => 
    article.categoryId === 13 || // Sponsored category ID
    article.source?.toLowerCase().includes('sponsored') ||
    article.title?.toLowerCase().includes('إعلان') ||
    article.title?.toLowerCase().includes('برعاية')
  );

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="bg-gray-100 min-h-screen" dir="rtl">
      <Header onOpenAuth={() => setIsAuthModalOpen(true)} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Page Title */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">المحتوى المدعوم</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            المحتوى المميز والمقالات المدعومة من شركائنا
          </p>
        </div>

        {/* Sponsored News */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">المحتوى المدعوم</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sponsoredNews.length > 0 ? (
              sponsoredNews.slice(0, 12).map((article: any) => (
                <div key={article.id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                  {article.imageUrl && (
                    <img 
                      src={article.imageUrl} 
                      alt={article.title}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  <div className="p-4">
                    <div className="flex items-center mb-2">
                      <Star className="h-4 w-4 text-yellow-500 ml-1" />
                      <span className="text-xs text-yellow-600 font-medium">مدعوم</span>
                    </div>
                    <a 
                      href={article.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="block hover:text-blue-600 transition-colors"
                    >
                      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{article.title}</h3>
                    </a>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{article.excerpt}</p>
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span>{article.source}</span>
                      <span>{new Date(article.publishedAt).toLocaleDateString('ar-SA')}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-8">
                <p className="text-gray-500">لا يوجد محتوى مدعوم متاح حالياً</p>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
      
      {isAuthModalOpen && (
        <SignInModal onClose={() => setIsAuthModalOpen(false)} />
      )}
    </div>
  );
}