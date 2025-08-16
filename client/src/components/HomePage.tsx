import { Header } from "./Header";
import { AdminControlledNewsFixed } from "./AdminControlledNewsFixed";
import { Footer } from "./Footer";
import { BottomAdBanner, BackgroundAd } from "./AdBanner";
// SignInModal import removed - authentication functionality disabled
import { useState, useEffect } from "react";
import { trackEvent } from "@/lib/analytics";
import { pageValidation } from "@/utils/pageValidation";
import { postUpdateValidation } from "@/utils/postUpdateValidation";

export default function HomePage() {
  // Authentication removed - will be implemented in future update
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
        Header: { navigation: true, homeLink: true },
        CategoryColumns: { categories: true, pageSettings: true },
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
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen" dir="rtl">
      {/* Removed BackgroundAd from homepage as no active background ad exists */}
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* News Categories Grid */}
        <section className="mb-12">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">عصفور - آخر الأخبار
</h1>
          <AdminControlledNewsFixed />
        </section>

        {/* Dynamic Advertisement Banner */}
        <section className="mb-12">
          <BottomAdBanner />
        </section>

      </main>
      <Footer />
      {/* Authentication modal removed - will be implemented in future update */}
    </div>
  );
}
