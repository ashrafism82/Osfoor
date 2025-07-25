import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AdminCategoryPage } from "@/components/AdminCategoryPage";

interface AdminControlledCategoryPageProps {
  category: string;
}

// Category name mapping from English to Arabic names and proper casing
const categoryMapping: Record<string, { nameAr: string; nameEn: string }> = {
  'politics': { nameAr: 'سياسة', nameEn: 'Politics' },
  'sports': { nameAr: 'رياضة', nameEn: 'Sports' },
  'technology': { nameAr: 'تكنولوجيا', nameEn: 'Technology' },
  'business': { nameAr: 'اقتصاد', nameEn: 'Business' },
  'entertainment': { nameAr: 'ترفيه', nameEn: 'Entertainment' },
  'health': { nameAr: 'صحة', nameEn: 'Health' },
  'science': { nameAr: 'علوم', nameEn: 'Science' },
  'culture': { nameAr: 'ثقافة', nameEn: 'Culture' },
  'religion': { nameAr: 'دين', nameEn: 'Religion' }
};

export default function AdminControlledCategoryPage({ category }: AdminControlledCategoryPageProps) {
  const categoryInfo = categoryMapping[category.toLowerCase()] || { nameAr: category, nameEn: category };

  return (
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen" dir="rtl">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Category Header - Centered */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            {categoryInfo.nameAr}
          </h1>
        </div>

        {/* Admin-controlled category content */}
        <section className="mb-12">
          <AdminCategoryPage 
            categoryName={categoryInfo.nameEn} 
            categoryNameAr={categoryInfo.nameAr} 
          />
        </section>

        {/* Advertisement Banner */}
        <section className="mb-12">
          <div className="relative bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-lg h-32 text-white overflow-hidden shadow-lg">
            <div className="absolute inset-0 bg-black bg-opacity-20"></div>
            <div className="relative z-10 p-6 h-full flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center mb-2">
                  <div className="w-3 h-3 bg-white rounded-full animate-pulse mr-2"></div>
                  <span className="text-xs font-medium bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full">
                    مدفوع
                  </span>
                </div>
                <h3 className="text-xl font-bold mb-1">عروض حصرية في {categoryInfo.nameAr}!</h3>
                <p className="text-sm opacity-90">
                  اكتشف أحدث المنتجات والخدمات في مجال {categoryInfo.nameAr}
                </p>
              </div>
              
              <div className="flex items-center space-x-4 space-x-reverse">
                <div className="text-center">
                  <div className="text-2xl font-bold">30%</div>
                  <div className="text-xs">خصم</div>
                </div>
                <button className="bg-white text-indigo-600 px-6 py-2 rounded-lg text-sm font-bold hover:bg-gray-100 transition-colors">
                  اطلع على العروض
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
    </div>
  );
}