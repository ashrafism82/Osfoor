import { ArrowRight, Palette, Music, BookOpen, Theater, Camera } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function CulturePage() {
  const cultureCategories = [
    {
      id: 'literature',
      title: 'الأدب',
      description: 'الأدب العربي والعالمي والشعر',
      icon: BookOpen,
      count: 287,
      color: 'bg-purple-500'
    },
    {
      id: 'arts',
      title: 'الفنون التشكيلية',
      description: 'الرسم والنحت والفنون البصرية',
      icon: Palette,
      count: 198,
      color: 'bg-pink-500'
    },
    {
      id: 'music',
      title: 'الموسيقى',
      description: 'الموسيقى العربية والعالمية',
      icon: Music,
      count: 156,
      color: 'bg-indigo-500'
    },
    {
      id: 'theater',
      title: 'المسرح والسينما',
      description: 'العروض المسرحية والأفلام',
      icon: Theater,
      count: 134,
      color: 'bg-amber-500'
    }
  ];

  const culturalEvents = [
    {
      id: 1,
      title: 'مهرجان القاهرة السينمائي الدولي يعلن عن قائمة الأفلام المشاركة',
      excerpt: 'كشف مهرجان القاهرة السينمائي الدولي عن قائمة الأفلام المشاركة في دورته الجديدة من مختلف دول العالم',
      category: 'سينما',
      location: 'القاهرة، مصر',
      publishedAt: 'منذ ساعة'
    },
    {
      id: 2,
      title: 'معرض الكتاب العربي يستضيف أكثر من 200 دار نشر',
      excerpt: 'انطلقت فعاليات معرض الكتاب العربي بمشاركة واسعة من دور النشر العربية والعالمية',
      category: 'أدب',
      location: 'بيروت، لبنان',
      publishedAt: 'منذ 3 ساعات'
    },
    {
      id: 3,
      title: 'فرقة أم كلثوم الموسيقية تحيي أمسية تراثية في دبي',
      excerpt: 'تقدم الفرقة الموسيقية أمسية تراثية تضم أجمل أغاني التراث العربي الأصيل',
      category: 'موسيقى',
      location: 'دبي، الإمارات',
      publishedAt: 'منذ يوم'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <span>الرئيسية</span>
          <ArrowRight className="h-4 w-4" />
          <span className="text-[#EC4E20]">ثقافة</span>
        </div>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">الأخبار الثقافية</h1>
          <p className="text-lg text-gray-600 max-w-3xl">
            تابع أحدث الأحداث والفعاليات الثقافية من عالم الأدب والفنون والموسيقى
          </p>
        </div>

        {/* Culture Categories Grid */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">المجالات الثقافية</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {cultureCategories.map((category) => {
              const IconComponent = category.icon;
              return (
                <Card key={category.id} className="group hover:shadow-lg transition-all duration-300 cursor-pointer border-0 shadow-md hover:scale-105">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-12 h-12 ${category.color} rounded-xl flex items-center justify-center`}>
                        <IconComponent className="h-6 w-6 text-white" />
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {category.count} مقال
                      </Badge>
                    </div>
                    <h3 className="font-bold text-gray-900 mb-2 group-hover:text-[#EC4E20] transition-colors">
                      {category.title}
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {category.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Cultural Events */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">الفعاليات الثقافية</h2>
            <button className="text-[#EC4E20] hover:text-[#d63d17] font-medium">
              عرض الكل
            </button>
          </div>
          
          <div className="space-y-6">
            {culturalEvents.map((event) => (
              <Card key={event.id} className="group hover:shadow-lg transition-shadow cursor-pointer border-0 shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <Badge variant="outline" className="text-[#EC4E20] border-[#EC4E20]">
                          {event.category}
                        </Badge>
                        <span className="text-sm text-gray-500">{event.location}</span>
                      </div>
                      
                      <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-[#EC4E20] transition-colors">
                        {event.title}
                      </h3>
                      
                      <p className="text-gray-600 leading-relaxed mb-4">
                        {event.excerpt}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">{event.publishedAt}</span>
                        <button className="text-[#EC4E20] hover:text-[#d63d17] font-medium text-sm">
                          اقرأ المزيد ←
                        </button>
                      </div>
                    </div>
                    
                    <div className="w-32 h-24 bg-gradient-to-br from-purple-100 to-purple-200 rounded-lg flex-shrink-0 flex items-center justify-center">
                      <Palette className="h-8 w-8 text-purple-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Cultural Quote */}
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-8 border border-purple-100">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mb-4">
              <BookOpen className="h-8 w-8 text-purple-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">اقتباس ثقافي</h3>
            <blockquote className="text-xl text-gray-800 font-semibold italic mb-4 leading-relaxed">
              "الثقافة هي ما يبقى بعد أن ننسى كل ما تعلمناه في المدرسة"
            </blockquote>
            <cite className="text-purple-600 font-medium">ألبرت أينشتاين</cite>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CulturePage;