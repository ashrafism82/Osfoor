import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { SignInModal } from "../components/SignInModal";
import { useState } from "react";
import { Heart, MessageCircle, Repeat, Share, TrendingUp, Hash } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { LoadingSpinner } from "../components/LoadingSpinner";

export default function TwitterPage() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  
  const { data: allNews = [], isLoading } = useQuery({
    queryKey: ['/api/news'],
  });

  // Filter news for Twitter category
  const twitterNews = (allNews as any[]).filter(article => 
    article.categoryId === 12 || // Twitter category ID
    article.source?.toLowerCase().includes('twitter') ||
    article.title?.toLowerCase().includes('تويتر') ||
    article.title?.toLowerCase().includes('تغريد')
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
          <h1 className="text-4xl font-bold text-gray-900 mb-4">تويتر</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            آخر الأخبار والتحديثات من منصة تويتر
          </p>
        </div>

        {/* Twitter News */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">أخبار تويتر</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {twitterNews.length > 0 ? (
              twitterNews.slice(0, 12).map((article: any) => (
                <div key={article.id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                  <div className="p-4">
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
                <p className="text-gray-500">لا توجد أخبار تويتر متاحة حالياً</p>
              </div>
            )}
          </div>
        </section>

        {/* Advertisement Banner */}
        <section className="mb-12">
          <div className="relative bg-gradient-to-br from-blue-500 via-purple-600 to-pink-600 rounded-lg h-32 text-white overflow-hidden shadow-lg">
            <div className="absolute inset-0 bg-black bg-opacity-20"></div>
            <div className="relative p-8 h-full flex items-center justify-center">
              <div className="text-center">
                <h3 className="text-xl font-bold mb-2">اكتشف المزيد</h3>
                <p className="text-sm opacity-90">تابع آخر الأخبار والتحديثات</p>
              </div>
            </div>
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