import { ArrowRight, BookOpen, Star, Clock, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SignInModal } from "@/components/SignInModal";
import { useState } from "react";

export function ReligionPage() {
  const [showSignIn, setShowSignIn] = useState(false);
  const religiousTopics = [
    {
      id: 'quran',
      title: 'القرآن الكريم',
      description: 'تفسير وتلاوة وعلوم القرآن',
      icon: BookOpen,
      count: 245,
      color: 'bg-green-500'
    },
    {
      id: 'hadith',
      title: 'الحديث الشريف',
      description: 'أحاديث النبي صلى الله عليه وسلم',
      icon: BookOpen,
      count: 189,
      color: 'bg-blue-500'
    },
    {
      id: 'fiqh',
      title: 'الفقه الإسلامي',
      description: 'الأحكام الشرعية والفتاوى',
      icon: BookOpen,
      count: 167,
      color: 'bg-purple-500'
    },
    {
      id: 'sirah',
      title: 'السيرة النبوية',
      description: 'حياة وسيرة النبي محمد صلى الله عليه وسلم',
      icon: Star,
      count: 124,
      color: 'bg-amber-500'
    }
  ];

  const featuredArticles = [
    {
      id: 1,
      title: 'فضائل شهر رمضان المبارك',
      excerpt: 'تعرف على الفضائل العظيمة لشهر رمضان وأهمية الصيام في الإسلام وكيفية الاستعداد للشهر الكريم',
      category: 'فقه',
      readTime: '5 دقائق',
      views: 2840,
      publishedAt: 'منذ 3 ساعات'
    },
    {
      id: 2,
      title: 'آداب تلاوة القرآن الكريم',
      excerpt: 'دليل شامل حول آداب تلاوة القرآن الكريم وكيفية التدبر في آياته والاستفادة من معانيه العظيمة',
      category: 'قرآن',
      readTime: '7 دقائق',
      views: 1950,
      publishedAt: 'منذ 6 ساعات'
    },
    {
      id: 3,
      title: 'أحكام الزكاة في الإسلام',
      excerpt: 'شرح مفصل لأحكام الزكاة ومقاديرها وشروط وجوبها ومصارفها الثمانية حسب الشريعة الإسلامية',
      category: 'فقه',
      readTime: '10 دقائق',
      views: 3200,
      publishedAt: 'منذ يوم'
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
          <span className="text-[#EC4E20]">دين</span>
        </div>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">الأخبار الدينية</h1>
          <p className="text-lg text-gray-600 max-w-3xl">
            تابع أحدث الأخبار والمقالات الدينية من القرآن الكريم والسنة النبوية والفقه الإسلامي
          </p>
        </div>

        {/* Religious Topics Grid */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">الأقسام الدينية</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {religiousTopics.map((topic) => {
              const IconComponent = topic.icon;
              return (
                <Card key={topic.id} className="group hover:shadow-lg transition-all duration-300 cursor-pointer border-0 shadow-md hover:scale-105">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-12 h-12 ${topic.color} rounded-xl flex items-center justify-center`}>
                        <IconComponent className="h-6 w-6 text-white" />
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {topic.count} مقال
                      </Badge>
                    </div>
                    <h3 className="font-bold text-gray-900 mb-2 group-hover:text-[#EC4E20] transition-colors">
                      {topic.title}
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {topic.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Featured Articles */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">المقالات المميزة</h2>
            <button className="text-[#EC4E20] hover:text-[#d63d17] font-medium">
              عرض الكل
            </button>
          </div>
          
          <div className="space-y-6">
            {featuredArticles.map((article) => (
              <Card key={article.id} className="group hover:shadow-lg transition-shadow cursor-pointer border-0 shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <Badge variant="outline" className="text-[#EC4E20] border-[#EC4E20]">
                          {article.category}
                        </Badge>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {article.readTime}
                          </div>
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {article.views.toLocaleString()}
                          </div>
                        </div>
                      </div>
                      
                      <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-[#EC4E20] transition-colors">
                        {article.title}
                      </h3>
                      
                      <p className="text-gray-600 leading-relaxed mb-4">
                        {article.excerpt}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">{article.publishedAt}</span>
                        <button className="text-[#EC4E20] hover:text-[#d63d17] font-medium text-sm">
                          اقرأ المزيد ←
                        </button>
                      </div>
                    </div>
                    
                    <div className="w-32 h-24 bg-gradient-to-br from-green-100 to-green-200 rounded-lg flex-shrink-0 flex items-center justify-center">
                      <BookOpen className="h-8 w-8 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Daily Verse Section */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-8 border border-green-100">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
              <BookOpen className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">آية اليوم</h3>
            <blockquote className="text-xl text-gray-800 font-semibold italic mb-4 leading-relaxed">
              "وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ"
            </blockquote>
            <cite className="text-green-600 font-medium">سورة الطلاق - الآية 2-3</cite>
          </div>
        </div>
        </div>
      </div>
      
      <Footer />
      <SignInModal isOpen={showSignIn} onClose={() => setShowSignIn(false)} />
    </>
  );
}

export default ReligionPage;