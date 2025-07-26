import { Header } from "../components/Header";
import { ScienceColumns } from "../components/ScienceColumns";
import { Footer } from "../components/Footer";
import { BottomAdBanner } from "../components/AdBanner";

import { useState } from "react";

export default function SciencePage() {

  return (
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen" dir="rtl">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Science Categories Grid */}
        <section className="mb-12">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">علوم</h1>
          <ScienceColumns />
        </section>

        {/* Dynamic Advertisement Banner */}
        <section className="mb-12">
          <BottomAdBanner categoryId={7} />
        </section>

      </main>
      
      <Footer />
    </div>
  );
}