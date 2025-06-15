import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { SignInModal } from "../components/SignInModal";
import { useState } from "react";
import { Play, Users, Eye, ThumbsUp, Clock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { LoadingSpinner } from "../components/LoadingSpinner";

export default function YouTubePage() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  
  const { data: allNews = [], isLoading } = useQuery({
    queryKey: ['/api/news'],
  });

  // Filter news for YouTube category
  const youtubeNews = allNews.filter(article => 
    article.categoryId === 11 || // YouTube category ID
    article.source?.toLowerCase().includes('youtube') ||
    article.title?.toLowerCase().includes('يوتيوب') ||
    article.title?.toLowerCase().includes('فيديو')
  );

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="bg-gray-100 min-h-screen" dir="rtl">
      <Header onOpenAuth={() => setIsAuthModalOpen(true)} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Page Title */}
        <section className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2 text-center">يوتيوب عربي</h1>
          <p className="text-gray-600 text-center">اكتشف أحدث المحتوى العربي على يوتيوب</p>
        </section>

        {/* Recommended Channels */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">قنوات مقترحة</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommendedChannels.map((channel) => (
              <div key={channel.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
                <div className="flex items-center mb-4">
                  <img 
                    src={channel.avatar} 
                    alt={channel.name}
                    className="w-16 h-16 rounded-full mr-4"
                  />
                  <div className="flex-1">
                    <div className="flex items-center">
                      <h3 className="font-semibold text-gray-900 ml-1">{channel.name}</h3>
                      {channel.isVerified && (
                        <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <Users className="h-4 w-4 ml-1" />
                      <span>{channel.subscribers} مشترك</span>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-4">{channel.description}</p>
                <button className="w-full bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition-colors">
                  اشتراك
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* YouTube News */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">أخبار يوتيوب</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {youtubeNews.length > 0 ? (
              youtubeNews.slice(0, 12).map((article) => (
                <div key={article.id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                  <div className="relative">
                    {article.imageUrl && (
                      <img 
                        src={article.imageUrl} 
                        alt={article.title}
                        className="w-full h-48 object-cover"
                      />
                    )}
                    <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                      <Play className="h-12 w-12 text-white opacity-0 hover:opacity-100 transition-opacity" fill="currentColor" />
                    </div>
                  </div>
                  <div className="p-4">
                    <a 
                      href={article.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="block hover:text-blue-600 transition-colors"
                    >
                      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{article.title}</h3>
                    </a>
                    <div className="flex items-center mb-2">
                      <span className="text-sm text-gray-600">{article.source}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <Clock className="h-4 w-4 ml-1" />
                      <span>{new Date(article.publishedAt).toLocaleDateString('ar-SA')}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-8">
                <p className="text-gray-500">لا توجد أخبار يوتيوب متاحة حالياً</p>
              </div>
            )}
          </div>
        </section>

        {/* Advertisement Banner */}
        <section className="mb-12">
          <div className="relative bg-gradient-to-br from-red-600 via-pink-600 to-purple-600 rounded-lg h-32 text-white overflow-hidden shadow-lg">
            <div className="absolute inset-0 bg-black bg-opacity-20"></div>
            <div className="relative z-10 p-6 h-full flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center mb-2">
                  <div className="w-3 h-3 bg-white rounded-full animate-pulse mr-2"></div>
                  <span className="text-xs font-medium bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full">
                    مدفوع
                  </span>
                </div>
                <h3 className="text-xl font-bold mb-1">أنشئ قناتك على يوتيوب!</h3>
                <p className="text-sm opacity-90">
                  ابدأ رحلتك في صناعة المحتوى مع أدوات احترافية
                </p>
              </div>
              
              <div className="flex items-center space-x-4 space-x-reverse">
                <div className="text-center">
                  <div className="text-2xl font-bold">مجاناً</div>
                  <div className="text-xs">البداية</div>
                </div>
                <button className="bg-white text-red-600 px-6 py-2 rounded-lg text-sm font-bold hover:bg-gray-100 transition-colors">
                  ابدأ الآن
                </button>
              </div>
            </div>
            
            <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-white bg-opacity-10 rounded-full animate-bounce"></div>
            <div className="absolute -left-2 -top-2 w-10 h-10 bg-white bg-opacity-10 rounded-full animate-ping"></div>
            <div className="absolute top-1/2 right-1/4 w-4 h-4 bg-yellow-400 bg-opacity-50 rounded-full animate-pulse"></div>
          </div>
        </section>

      </main>
      
      <Footer />
      <SignInModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
}