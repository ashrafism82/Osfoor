import { ArrowRight, FlaskConical, Microscope, Atom, Telescope, Dna } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SignInModal } from "@/components/SignInModal";
import { useState } from "react";

export function SciencePage() {
  const [showSignIn, setShowSignIn] = useState(false);
  const scienceFields = [
    {
      id: 'physics',
      title: 'الفيزياء',
      description: 'اكتشافات في عالم الفيزياء والكون',
      icon: Atom,
      count: 156,
      color: 'bg-blue-500'
    },
    {
      id: 'chemistry',
      title: 'الكيمياء',
      description: 'البحوث والتطورات الكيميائية',
      icon: FlaskConical,
      count: 142,
      color: 'bg-green-500'
    },
    {
      id: 'biology',
      title: 'علم الأحياء',
      description: 'اكتشافات في عالم الكائنات الحية',
      icon: Dna,
      count: 198,
      color: 'bg-emerald-500'
    },
    {
      id: 'astronomy',
      title: 'علم الفلك',
      description: 'استكشاف الفضاء والكواكب',
      icon: Telescope,
      count: 89,
      color: 'bg-purple-500'
    }
  ];

  const latestResearch = [
    {
      id: 1,
      title: 'اكتشاف جديد في علاج السرطان باستخدام العلاج المناعي',
      excerpt: 'توصل العلماء إلى طريقة جديدة لعلاج السرطان باستخدام الخلايا المناعية المعدلة وراثياً',
      field: 'طب',
      institution: 'جامعة هارفارد',
      publishedAt: 'منذ يومين'
    },
    {
      id: 2,
      title: 'رصد موجات جاذبية جديدة من اندماج الثقوب السوداء',
      excerpt: 'رصد العلماء موجات جاذبية قوية ناتجة عن اندماج ثقبين أسودين في مجرة بعيدة',
      field: 'فلك',
      institution: 'ناسا',
      publishedAt: 'منذ 3 أيام'
    },
    {
      id: 3,
      title: 'تطوير بطارية جديدة تدوم 10 مرات أطول',
      excerpt: 'ابتكر فريق من العلماء تقنية بطارية ثورية باستخدام مواد نانوية جديدة',
      field: 'تكنولوجيا',
      institution: 'معهد التكنولوجيا',
      publishedAt: 'منذ أسبوع'
    }
  ];

  return (
    <>
      <Header onOpenAuth={() => setShowSignIn(true)} />
      <div className="min-h-screen bg-gray-50" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <span>الرئيسية</span>
          <ArrowRight className="h-4 w-4" />
          <span className="text-[#EC4E20]">علوم</span>
        </div>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">الأخبار العلمية</h1>
          <p className="text-lg text-gray-600 max-w-3xl">
            اكتشف أحدث التطورات والاكتشافات العلمية من جميع أنحاء العالم
          </p>
        </div>

        {/* Science Fields Grid */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">المجالات العلمية</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {scienceFields.map((field) => {
              const IconComponent = field.icon;
              return (
                <Card key={field.id} className="group hover:shadow-lg transition-all duration-300 cursor-pointer border-0 shadow-md hover:scale-105">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-12 h-12 ${field.color} rounded-xl flex items-center justify-center`}>
                        <IconComponent className="h-6 w-6 text-white" />
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {field.count} مقال
                      </Badge>
                    </div>
                    <h3 className="font-bold text-gray-900 mb-2 group-hover:text-[#EC4E20] transition-colors">
                      {field.title}
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {field.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Latest Research */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">أحدث البحوث العلمية</h2>
            <button className="text-[#EC4E20] hover:text-[#d63d17] font-medium">
              عرض الكل
            </button>
          </div>
          
          <div className="space-y-6">
            {latestResearch.map((research) => (
              <Card key={research.id} className="group hover:shadow-lg transition-shadow cursor-pointer border-0 shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <Badge variant="outline" className="text-[#EC4E20] border-[#EC4E20]">
                          {research.field}
                        </Badge>
                        <span className="text-sm text-gray-500">{research.institution}</span>
                      </div>
                      
                      <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-[#EC4E20] transition-colors">
                        {research.title}
                      </h3>
                      
                      <p className="text-gray-600 leading-relaxed mb-4">
                        {research.excerpt}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">{research.publishedAt}</span>
                        <button className="text-[#EC4E20] hover:text-[#d63d17] font-medium text-sm">
                          اقرأ البحث ←
                        </button>
                      </div>
                    </div>
                    
                    <div className="w-32 h-24 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex-shrink-0 flex items-center justify-center">
                      <Microscope className="h-8 w-8 text-blue-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Science Fact */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-8 border border-blue-100">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
              <FlaskConical className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">حقيقة علمية</h3>
            <p className="text-xl text-gray-800 font-semibold mb-4 leading-relaxed">
              يحتوي جسم الإنسان على حوالي 37.2 تريليون خلية، وكل خلية تحتوي على نفس الحمض النووي
            </p>
            <cite className="text-blue-600 font-medium">معهد الصحة الوطني الأمريكي</cite>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SciencePage;