import { Header } from "../components/Header";
import { CultureColumns } from "../components/CultureColumns";
import { Footer } from "../components/Footer";

import { useState } from "react";

export default function CulturePage() {

  return (
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen" dir="rtl">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Culture Categories Grid */}
        <section className="mb-12">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">ثقافة</h1>
          <CultureColumns />
        </section>



      </main>
      
      <Footer />
    </div>
  );
}