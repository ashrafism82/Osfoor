import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AdminCategoryPage } from "@/components/AdminCategoryPage";
import { BottomAdBanner } from "@/components/AdBanner";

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
  'religion': { nameAr: 'دين', nameEn: 'Religion' },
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

        {/* Bottom Ad Banner for Category */}
        <section className="mb-12">
          <BottomAdBanner categoryId={
            category === 'politics' ? 1 :
            category === 'sports' ? 2 :
            category === 'technology' ? 3 :
            category === 'business' ? 4 :
            category === 'health' ? 5 :
            category === 'entertainment' ? 6 :
            category === 'religion' ? 7 :
            category === 'science' ? 8 :
            category === 'culture' ? 9 : 1
          } />
        </section>

      </main>
      
      <Footer />
    </div>
  );
}