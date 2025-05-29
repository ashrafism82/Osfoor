import { ArrowRight, HeartPulse, Stethoscope, Pill, Activity, Brain } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function HealthPage() {
  const healthCategories = [
    {
      id: 'medicine',
      title: 'الطب',
      description: 'آخر التطورات الطبية والعلاجات',
      icon: Stethoscope,
      count: 234,
      color: 'bg-red-500'
    },
    {
      id: 'nutrition',
      title: 'التغذية',
      description: 'نصائح التغذية الصحية والحميات',
      icon: Activity,
      count: 189,
      color: 'bg-green-500'
    },
    {
      id: 'mental-health',
      title: 'الصحة النفسية',
      description: 'العناية بالصحة النفسية والعقلية',
      icon: Brain,
      count: 156,
      color: 'bg-purple-500'
    },
    {
      id: 'pharmacy',
      title: 'الصيدلة',
      description: 'معلومات عن الأدوية والعقاقير',
      icon: Pill,
      count: 98,
      color: 'bg-blue-500'
    }
  ];

  const healthNews = [
    {
      id: 1,
      title: 'دراسة جديدة تكشف فوائد المشي اليومي لصحة القلب',
      excerpt: 'أثبتت دراسة حديثة أن المشي لمدة 30 دقيقة يومياً يقلل من خطر الإصابة بأمراض القلب بنسبة 35%',
      category: 'قلب',
      source: 'جمعية القلب الأمريكية',
      publishedAt: 'منذ ساعتين'
    },
    {
      id: 2,
      title: 'أطعمة طبيعية تساعد في تقوية جهاز المناعة',
      excerpt: 'تعرف على أفضل الأطعمة الطبيعية التي تساعد في تعزيز جهاز المناعة ومحاربة الأمراض',
      category: 'تغذية',
      source: 'منظمة الصحة العالمية',
      publishedAt: 'منذ 4 ساعات'
    },
    {
      id: 3,
      title: 'تقنيات التأمل والاسترخاء لتخفيف التوتر والقلق',
      excerpt: 'دليل شامل حول تقنيات التأمل والتنفس العميق التي تساعد في تخفيف التوتر والقلق النفسي',
      category: 'نفسية',
      source: 'الجمعية النفسية الأمريكية',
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
          <span className="text-[#EC4E20]">صحة</span>
        </div>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">الأخبار الصحية</h1>
          <p className="text-lg text-gray-600 max-w-3xl">
            تابع أحدث الأخبار والنصائح الصحية من مختلف التخصصات الطبية
          </p>
        </div>

        {/* Health Categories Grid */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">التخصصات الطبية</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {healthCategories.map((category) => {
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

        {/* Health News */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">أحدث الأخبار الصحية</h2>
            <button className="text-[#EC4E20] hover:text-[#d63d17] font-medium">
              عرض الكل
            </button>
          </div>
          
          <div className="space-y-6">
            {healthNews.map((news) => (
              <Card key={news.id} className="group hover:shadow-lg transition-shadow cursor-pointer border-0 shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <Badge variant="outline" className="text-[#EC4E20] border-[#EC4E20]">
                          {news.category}
                        </Badge>
                        <span className="text-sm text-gray-500">{news.source}</span>
                      </div>
                      
                      <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-[#EC4E20] transition-colors">
                        {news.title}
                      </h3>
                      
                      <p className="text-gray-600 leading-relaxed mb-4">
                        {news.excerpt}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">{news.publishedAt}</span>
                        <button className="text-[#EC4E20] hover:text-[#d63d17] font-medium text-sm">
                          اقرأ المزيد ←
                        </button>
                      </div>
                    </div>
                    
                    <div className="w-32 h-24 bg-gradient-to-br from-red-100 to-red-200 rounded-lg flex-shrink-0 flex items-center justify-center">
                      <HeartPulse className="h-8 w-8 text-red-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Health Tip */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-8 border border-green-100">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
              <HeartPulse className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">نصيحة صحية</h3>
            <p className="text-xl text-gray-800 font-semibold mb-4 leading-relaxed">
              اشرب 8 أكواب من الماء يومياً للحفاظ على ترطيب الجسم وصحة الكلى
            </p>
            <cite className="text-green-600 font-medium">منظمة الصحة العالمية</cite>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HealthPage;