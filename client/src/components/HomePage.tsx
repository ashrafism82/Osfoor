import { Header } from "./Header";
import { CategoryColumns } from "./CategoryColumns";
import { CountryCards } from "./CountryCards";
import { Footer } from "./Footer";
import { SignInModal } from "./SignInModal";
import { useState } from "react";
import { trackEvent } from "@/lib/analytics";

export default function HomePage() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const handleTermsClick = () => {
    trackEvent('terms_click', 'footer', 'terms');
    window.location.href = '/terms';
  };

  const handlePrivacyClick = () => {
    trackEvent('privacy_click', 'footer', 'privacy');
    window.location.href = '/privacy';
  };

  const handleContactClick = () => {
    trackEvent('contact_click', 'footer', 'contact');
    window.location.href = '/contact';
  };

  return (
    <div className="bg-gray-100 min-h-screen" dir="rtl">
      <Header onOpenAuth={() => setIsAuthModalOpen(true)} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* News Categories Grid */}
        <section className="mb-12">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">عصفور - أخبار العالم العربي</h1>
          <CategoryColumns />
        </section>

        {/* Arab Countries Section */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">الدول العربية</h2>
          <CountryCards />
        </section>

        {/* Advertisement Banner */}
        <section className="mb-12">
          <div className="relative bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 rounded-lg h-32 text-white overflow-hidden shadow-lg">
            <div className="absolute inset-0 bg-black bg-opacity-20"></div>
            <div className="relative z-10 p-6 h-full flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center mb-2">
                  <div className="w-3 h-3 bg-white rounded-full animate-pulse mr-2"></div>
                  <span className="text-xs font-medium bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full">
                    مدفوع
                  </span>
                </div>
                <h3 className="text-xl font-bold mb-1">أحدث الأخبار من عصفور!</h3>
                <p className="text-sm opacity-90">
                  تابع آخر التطورات والأحداث في العالم العربي
                </p>
              </div>
              
              <div className="flex items-center space-x-4 space-x-reverse">
                <div className="text-center">
                  <div className="text-2xl font-bold">24/7</div>
                  <div className="text-xs">تغطية مباشرة</div>
                </div>
                <button 
                  onClick={() => trackEvent('subscription_click', 'homepage', 'hero_banner')}
                  className="bg-white text-emerald-600 px-6 py-2 rounded-lg text-sm font-bold hover:bg-gray-100 transition-colors"
                >
                  اشترك الآن
                </button>
              </div>
            </div>
            
            <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-white bg-opacity-10 rounded-full animate-bounce"></div>
            <div className="absolute -left-8 top-4 w-8 h-8 bg-white bg-opacity-10 rounded-full animate-pulse"></div>
          </div>
        </section>

      </main>

      <Footer />
      
      <SignInModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
      />
    </div>
  );
}
