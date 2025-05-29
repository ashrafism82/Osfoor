import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, FlaskConical, HeartPulse, Palette } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { Category } from "@shared/schema";

interface SubCategory {
  id: string;
  name: string;
  nameAr: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}

const getCategorySubcategories = (categoryName: string): SubCategory[] => {
  const subcategoriesMap: Record<string, SubCategory[]> = {
    'دين': [
      {
        id: 'quran',
        name: 'Quran',
        nameAr: 'القرآن الكريم',
        icon: BookOpen,
        description: 'تفسير وتلاوة القرآن الكريم'
      },
      {
        id: 'hadith',
        name: 'Hadith',
        nameAr: 'الحديث الشريف',
        icon: BookOpen,
        description: 'أحاديث النبي محمد صلى الله عليه وسلم'
      },
      {
        id: 'fiqh',
        name: 'Fiqh',
        nameAr: 'الفقه الإسلامي',
        icon: BookOpen,
        description: 'الأحكام الشرعية والفتاوى'
      },
      {
        id: 'islamic-history',
        name: 'Islamic History',
        nameAr: 'التاريخ الإسلامي',
        icon: BookOpen,
        description: 'تاريخ الإسلام والحضارة الإسلامية'
      }
    ],
    'علوم': [
      {
        id: 'physics',
        name: 'Physics',
        nameAr: 'الفيزياء',
        icon: FlaskConical,
        description: 'علم الفيزياء والاكتشافات العلمية'
      },
      {
        id: 'chemistry',
        name: 'Chemistry',
        nameAr: 'الكيمياء',
        icon: FlaskConical,
        description: 'علم الكيمياء والتفاعلات'
      },
      {
        id: 'biology',
        name: 'Biology',
        nameAr: 'الأحياء',
        icon: FlaskConical,
        description: 'علم الأحياء والطبيعة'
      },
      {
        id: 'astronomy',
        name: 'Astronomy',
        nameAr: 'علم الفلك',
        icon: FlaskConical,
        description: 'علم الفلك والفضاء'
      }
    ],
    'صحة': [
      {
        id: 'medicine',
        name: 'Medicine',
        nameAr: 'الطب',
        icon: HeartPulse,
        description: 'الأخبار الطبية والعلاجات'
      },
      {
        id: 'nutrition',
        name: 'Nutrition',
        nameAr: 'التغذية',
        icon: HeartPulse,
        description: 'التغذية الصحية والحميات'
      },
      {
        id: 'fitness',
        name: 'Fitness',
        nameAr: 'اللياقة البدنية',
        icon: HeartPulse,
        description: 'التمارين الرياضية واللياقة'
      },
      {
        id: 'mental-health',
        name: 'Mental Health',
        nameAr: 'الصحة النفسية',
        icon: HeartPulse,
        description: 'الصحة النفسية والعلاج النفسي'
      }
    ],
    'ثقافة': [
      {
        id: 'literature',
        name: 'Literature',
        nameAr: 'الأدب',
        icon: Palette,
        description: 'الأدب العربي والعالمي'
      },
      {
        id: 'arts',
        name: 'Arts',
        nameAr: 'الفنون',
        icon: Palette,
        description: 'الفنون التشكيلية والبصرية'
      },
      {
        id: 'music',
        name: 'Music',
        nameAr: 'الموسيقى',
        icon: Palette,
        description: 'الموسيقى العربية والعالمية'
      },
      {
        id: 'theater',
        name: 'Theater',
        nameAr: 'المسرح',
        icon: Palette,
        description: 'المسرح والعروض الثقافية'
      }
    ]
  };

  return subcategoriesMap[categoryName] || [];
};

interface CategoryPageProps {
  category: string;
}

export function CategoryPage({ category }: CategoryPageProps) {
  const { data: categoryData, isLoading } = useQuery<Category>({
    queryKey: ['/api/categories/name', category],
  });

  const subcategories = getCategorySubcategories(category);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#EC4E20] mx-auto mb-4"></div>
          <p className="text-gray-600">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <span>الرئيسية</span>
            <ArrowRight className="h-4 w-4" />
            <span className="text-[#EC4E20]">{categoryData?.nameAr || category}</span>
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {categoryData?.nameAr || category}
          </h1>
          <p className="text-gray-600 max-w-2xl">
            {categoryData?.description || `أحدث الأخبار في مجال ${category}`}
          </p>
        </div>

        {/* Subcategories Grid */}
        {subcategories.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">الأقسام الفرعية</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {subcategories.map((subcat) => {
                const IconComponent = subcat.icon;
                return (
                  <Card key={subcat.id} className="group hover:shadow-lg transition-shadow cursor-pointer border-0 shadow-md">
                    <CardContent className="p-6 text-center">
                      <div className="mb-4">
                        <div className="w-12 h-12 bg-[#EC4E20]/10 rounded-full flex items-center justify-center mx-auto group-hover:bg-[#EC4E20]/20 transition-colors">
                          <IconComponent className="h-6 w-6 text-[#EC4E20]" />
                        </div>
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-2">
                        {subcat.nameAr}
                      </h3>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {subcat.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* News Section */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">أحدث الأخبار</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Placeholder for news items */}
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <Card key={item} className="group hover:shadow-lg transition-shadow cursor-pointer border-0 shadow-md">
                <CardContent className="p-0">
                  <div className="aspect-video bg-gray-200 rounded-t-lg mb-4"></div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-[#EC4E20] transition-colors">
                      عنوان الخبر هنا - نص تجريبي لعرض شكل الخبر
                    </h3>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-3">
                      هذا نص تجريبي لعرض مقتطف من الخبر. يمكن أن يحتوي على معلومات مهمة حول الموضوع...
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
        </div>
      </div>
    </div>
  );
}

export default CategoryPage;