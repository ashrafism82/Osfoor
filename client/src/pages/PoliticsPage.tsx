import { Header } from "@/components/Header";
import { AdminCategoryPage } from "@/components/AdminCategoryPage";
import { Footer } from "@/components/Footer";
import { TopAdBanner, BottomAdBanner } from "@/components/AdBanner";

import { useState } from "react";

export default function PoliticsPage() {

  return (
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen" dir="rtl">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Top Ad Banner */}
        <TopAdBanner categoryId={1} className="mb-8" />
        
        {/* Politics Categories Grid */}
        <section className="mb-12">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">السياسة</h1>
          <AdminCategoryPage categoryName="politics" categoryNameAr="السياسة والأخبار" />
        </section>

        {/* Bottom Ad Banner */}
        <BottomAdBanner categoryId={1} className="mb-8" />

      </main>
      <Footer />
    </div>
  );
}