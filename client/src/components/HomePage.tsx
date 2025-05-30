import { Header } from "./Header";
import { CategoryColumns } from "./CategoryColumns";
import { CountryCards } from "./CountryCards";
import { Footer } from "./Footer";
import { SignInModal } from "./SignInModal";
import { useState } from "react";

export default function HomePage() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <div className="bg-gray-100 min-h-screen" dir="rtl">
      <Header onOpenAuth={() => setIsAuthModalOpen(true)} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* News Categories Grid */}
        <section className="mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">الأخبار والفئات</h1>
          <CategoryColumns />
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
