import { Header } from "@/components/Header";
import { AdminCategoryPage } from "@/components/AdminCategoryPage";
import { CountryCards } from "@/components/CountryCards";
import { Footer } from "@/components/Footer";
import { TopAdBanner, BottomAdBanner, BackgroundAd } from "@/components/AdBanner";

import { useState } from "react";

export default function SportsPage() {

  return (
    <div className="relative bg-gray-100 dark:bg-gray-900 min-h-screen" dir="rtl">
      {/* Background Ad */}
      <BackgroundAd categoryId={2} />
      
      {/* Main Content */}
      <div className="relative z-10 backdrop-blur-[2px] min-h-screen bg-white dark:bg-gray-900" style={{ opacity: 'var(--background-ad-contrast, 0.85)' }}>
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          {/* Top Ad Banner */}
          <TopAdBanner categoryId={2} className="mb-8" />
          
          {/* Sports Categories Grid */}
          <section className="mb-12">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">رياضة</h1>
            <AdminCategoryPage categoryName="sports" categoryNameAr="رياضة" />
          </section>

          {/* Bottom Ad Banner */}
          <BottomAdBanner categoryId={2} className="mb-8" />

        </main>
        <Footer />
      </div>
    </div>
  );
}