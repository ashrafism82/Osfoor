import { ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SignInModal } from "@/components/SignInModal";
import { useState } from "react";

interface SimpleCategoryPageProps {
  category: string;
}

export function SimpleCategoryPage({ category }: SimpleCategoryPageProps) {
  const [showSignIn, setShowSignIn] = useState(false);

  return (
    <div className="bg-gray-100 min-h-screen" dir="rtl">
      <Header onOpenAuth={() => setShowSignIn(true)} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <span>الرئيسية</span>
          <ArrowRight className="h-4 w-4" />
          <span className="text-[#EC4E20]">{category}</span>
        </div>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">أخبار {category}</h1>
          <p className="text-lg text-gray-600">
            تابع أحدث الأخبار والتطورات في مجال {category}
          </p>
        </div>

        {/* News Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <Card key={item} className="group hover:shadow-lg transition-shadow cursor-pointer border-0 shadow-md">
              <CardContent className="p-0">
                <div className="aspect-video bg-gray-200 rounded-t-lg"></div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-[#EC4E20] transition-colors">
                    عنوان الخبر في {category} - نص تجريبي لعرض شكل الخبر
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">
                    هذا نص تجريبي لعرض مقتطف من الخبر في مجال {category}. يمكن أن يحتوي على معلومات مهمة...
                  </p>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>المصدر</span>
                    <span>منذ ساعتين</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
      
      <Footer />
      <SignInModal isOpen={showSignIn} onClose={() => setShowSignIn(false)} />
    </div>
  );
}

export default SimpleCategoryPage;