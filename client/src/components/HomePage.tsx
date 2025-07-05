import { Header } from "./Header";
import { AdminControlledNewsFixed } from "./AdminControlledNewsFixed";
import { Footer } from "./Footer";
import { SignInModal } from "./SignInModal";
import { useState, useEffect } from "react";
import { trackEvent } from "@/lib/analytics";
import { pageValidation } from "@/utils/pageValidation";
import { postUpdateValidation } from "@/utils/postUpdateValidation";

export default function HomePage() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [pageValidated, setPageValidated] = useState(false);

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

  // Page validation and error prevention
  useEffect(() => {
    const validateHomePage = () => {
      const components = {
        Header: { navigation: true },
        AdminControlledNews: { categories: true, pageSettings: true },
        Footer: { links: true }
      };

      const validation = pageValidation.validatePage('HomePage', components);
      
      if (!validation.isValid) {
        console.warn('HomePage validation failed:', validation.errors);
        // Force re-render if validation fails
        setTimeout(() => setPageValidated(true), 100);
      } else {
        setPageValidated(true);
      }

      if (validation.warnings.length > 0) {
        console.info('HomePage warnings:', validation.warnings);
      }
    };

    validateHomePage();
    
    // Set up interval to prevent cache conflicts
    const interval = setInterval(() => {
      pageValidation.preventCacheConflicts();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Disabled validation system temporarily to fix reverting issue
  // useEffect(() => {
  //   const runPostUpdateValidation = async () => {
  //     await postUpdateValidation.validateComponent('HomePage');
  //     await postUpdateValidation.validateComponent('Header');
  //     await postUpdateValidation.validateComponent('CategoryColumns');
  //   };

  //   // Run validation after component mounts
  //   setTimeout(runPostUpdateValidation, 500);

  //   // Run validation when page becomes visible
  //   const handleVisibilityChange = () => {
  //     if (!document.hidden) {
  //       setTimeout(runPostUpdateValidation, 100);
  //     }
  //   };

  //   document.addEventListener('visibilitychange', handleVisibilityChange);
    
  //   return () => {
  //     document.removeEventListener('visibilitychange', handleVisibilityChange);
  //   };
  // }, [pageValidated]);

  return (
    <div className="bg-gray-100 min-h-screen" dir="rtl">
      <Header onOpenAuth={() => setIsAuthModalOpen(true)} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* News Categories Grid */}
        <section className="mb-12">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">عصفور - أخبار العالم العربي</h1>
          <AdminControlledNewsFixed />
        </section>

        {/* Advertisement Banner */}
        <section className="mb-12">
          <div className="relative bg-gradient-to-br from-indigo-600 via-purple-600 to-blue-700 rounded-lg h-32 text-white overflow-hidden shadow-lg">
            <div className="absolute inset-0 bg-black bg-opacity-20"></div>
            <div className="relative z-10 p-6 h-full flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center mb-2">
                  <div className="w-3 h-3 bg-white rounded-full animate-pulse mr-2"></div>
                  <span className="text-xs font-medium bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full">
                    مدفوع
                  </span>
                </div>
                <h3 className="text-xl font-bold mb-1">ابق على اطلاع دائم!</h3>
                <p className="text-sm opacity-90">
                  احصل على آخر الأخبار من جميع أنحاء العالم العربي
                </p>
              </div>
              
              <div className="flex items-center space-x-4 space-x-reverse">
                <div className="text-center">
                  <div className="text-2xl font-bold">24/7</div>
                  <div className="text-xs">تحديث</div>
                </div>
                <button className="bg-white text-blue-600 px-6 py-2 rounded-lg text-sm font-bold hover:bg-gray-100 transition-colors">
                  اشترك الآن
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
      
      <SignInModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
      />
    </div>
  );
}
