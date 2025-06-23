import { Header } from "@/components/Header";
import { AdminCategoryPage } from "@/components/AdminCategoryPage";
import { CountryCards } from "@/components/CountryCards";
import { Footer } from "@/components/Footer";
import { SignInModal } from "@/components/SignInModal";
import { useState } from "react";



export default function SportsPage() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <div className="bg-gray-100 min-h-screen" dir="rtl">
      <Header onOpenAuth={() => setIsAuthModalOpen(true)} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Sports Categories Grid */}
        <section className="mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">الأخبار والفئات</h1>
          <AdminCategoryPage categoryName="sports" categoryNameAr="رياضة" />
        </section>

        {/* Advertisement Banner */}
        <section className="mb-12">
          <div className="relative bg-gradient-to-br from-green-600 via-blue-600 to-purple-600 rounded-lg h-32 text-white overflow-hidden shadow-lg">
            <div className="absolute inset-0 bg-black bg-opacity-20"></div>
            <div className="relative z-10 p-6 h-full flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center mb-2">
                  <div className="w-3 h-3 bg-white rounded-full animate-pulse mr-2"></div>
                  <span className="text-xs font-medium bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full">
                    مدفوع
                  </span>
                </div>
                <h3 className="text-xl font-bold mb-1">عروض رياضية حصرية!</h3>
                <p className="text-sm opacity-90">
                  احصل على أفضل المعدات الرياضية بأسعار لا تُقاوم
                </p>
              </div>
              
              <div className="flex items-center space-x-4 space-x-reverse">
                <div className="text-center">
                  <div className="text-2xl font-bold">50%</div>
                  <div className="text-xs">خصم</div>
                </div>
                <button className="bg-white text-blue-600 px-6 py-2 rounded-lg text-sm font-bold hover:bg-gray-100 transition-colors">
                  اشتري الآن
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