import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { SignInModal } from "../components/SignInModal";
import { useState } from "react";
import { Star, Tag, Clock, Eye, Share2 } from "lucide-react";

export default function SponsoredPage() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const sponsoredNews = [
    {
      id: 1,
      title: "أحدث تقنيات الذكاء الاصطناعي في قطاع الصحة تحقق نجاحاً باهراً",
      excerpt: "شركة رائدة في مجال التكنولوجيا تطلق حلولاً مبتكرة تساهم في تطوير الرعاية الصحية",
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=200&fit=crop",
      sponsor: "تك هيلث",
      category: "تكنولوجيا",
      readTime: "3 دقائق",
      views: "12.5K",
      publishedAt: "منذ ساعتين"
    },
    {
      id: 2,
      title: "استثمارات جديدة في مشاريع الطاقة المتجددة بقيمة 2 مليار ريال",
      excerpt: "مجموعة استثمارية كبرى تعلن عن خططها التوسعية في مجال الطاقة النظيفة",
      image: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=400&h=200&fit=crop",
      sponsor: "مجموعة الطاقة الخضراء",
      category: "أعمال",
      readTime: "4 دقائق",
      views: "8.7K",
      publishedAt: "منذ 3 ساعات"
    },
    {
      id: 3,
      title: "منصة تعليمية جديدة تقدم دورات مجانية لأكثر من مليون طالب",
      excerpt: "منصة تعليمية رقمية تطلق مبادرة لتوفير التعليم المجاني للجميع",
      image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&h=200&fit=crop",
      sponsor: "أكاديمية المستقبل",
      category: "تعليم",
      readTime: "5 دقائق",
      views: "15.2K",
      publishedAt: "منذ 4 ساعات"
    },
    {
      id: 4,
      title: "تطبيق توصيل طعام يحقق نمواً استثنائياً بنسبة 200% خلال العام",
      excerpt: "شركة ناشئة في مجال توصيل الطعام تحقق أرقاماً قياسية وتوسع خدماتها",
      image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=200&fit=crop",
      sponsor: "فودي إكسبرس",
      category: "أعمال",
      readTime: "3 دقائق",
      views: "9.8K",
      publishedAt: "منذ 5 ساعات"
    },
    {
      id: 5,
      title: "مركز طبي متخصص يفتتح أحدث وحدة للعلاج بالذكاء الاصطناعي",
      excerpt: "مستشفى رائد يستخدم أحدث التقنيات لتقديم خدمات طبية متطورة",
      image: "https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=400&h=200&fit=crop",
      sponsor: "مستشفى الحياة الجديدة",
      category: "صحة",
      readTime: "4 دقائق",
      views: "11.3K",
      publishedAt: "منذ 6 ساعات"
    },
    {
      id: 6,
      title: "شركة عقارية تطلق مشروعاً سكنياً صديقاً للبيئة في الرياض",
      excerpt: "مشروع سكني جديد يعتمد على تقنيات البناء المستدام والطاقة المتجددة",
      image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400&h=200&fit=crop",
      sponsor: "العمران الأخضر",
      category: "عقارات",
      readTime: "6 دقائق",
      views: "7.4K",
      publishedAt: "منذ 7 ساعات"
    }
  ];

  return (
    <div className="bg-gray-100 min-h-screen" dir="rtl">
      <Header onOpenAuth={() => setIsAuthModalOpen(true)} />
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Page Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">المحتوى المدعوم</h1>
          <p className="text-gray-600">محتوى مميز من شركائنا الموثوقين</p>
        </div>

        {/* Ad Banner */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-[#EC4E20] to-[#FF9505] rounded-lg p-6 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-black bg-opacity-10"></div>
            <div className="relative z-10">
              <div className="flex items-center mb-2">
                <Tag className="h-5 w-5 ml-2" />
                <span className="text-sm font-medium">إعلان مميز</span>
              </div>
              <h2 className="text-2xl font-bold mb-2">عروض حصرية لفترة محدودة!</h2>
              <p className="text-sm opacity-90 mb-4">
                احصل على خصومات تصل إلى 70% على منتجاتنا المميزة
              </p>
              <button className="bg-white text-[#EC4E20] px-6 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors">
                اكتشف العروض
              </button>
            </div>
            <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-white bg-opacity-10 rounded-full"></div>
            <div className="absolute -left-4 -top-4 w-12 h-12 bg-white bg-opacity-10 rounded-full"></div>
          </div>
        </div>

        {/* Sponsored News Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {sponsoredNews.map((article) => (
            <div key={article.id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
              {/* Paid Label */}
              <div className="relative">
                <img 
                  src={article.image} 
                  alt={article.title}
                  className="w-full h-48 object-cover"
                />
                <div className="absolute top-3 right-3">
                  <span className="bg-[#EC4E20] text-white text-xs font-bold px-2 py-1 rounded-full flex items-center">
                    <Tag className="h-3 w-3 ml-1" />
                    مدفوع
                  </span>
                </div>
                <div className="absolute bottom-3 right-3">
                  <span className="bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                    {article.category}
                  </span>
                </div>
              </div>
              
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-[#EC4E20] font-medium">برعاية {article.sponsor}</span>
                  <span className="text-xs text-gray-500 flex items-center">
                    <Clock className="h-3 w-3 ml-1" />
                    {article.publishedAt}
                  </span>
                </div>
                
                <h3 className="text-sm font-bold text-gray-900 mb-2 line-clamp-2">
                  {article.title}
                </h3>
                
                <p className="text-xs text-gray-600 mb-3 line-clamp-2">
                  {article.excerpt}
                </p>
                
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <div className="flex items-center space-x-3 space-x-reverse">
                    <span className="flex items-center">
                      <Eye className="h-3 w-3 ml-1" />
                      {article.views}
                    </span>
                    <span className="flex items-center">
                      <Clock className="h-3 w-3 ml-1" />
                      {article.readTime}
                    </span>
                  </div>
                  <button className="text-[#EC4E20] hover:text-[#FF9505] transition-colors">
                    <Share2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Another Ad Banner */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-6 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-black bg-opacity-10"></div>
            <div className="relative z-10">
              <div className="flex items-center mb-2">
                <Star className="h-5 w-5 ml-2 text-yellow-300" />
                <span className="text-sm font-medium">منتج مميز</span>
              </div>
              <h2 className="text-xl font-bold mb-2">الحل الأمثل لاحتياجاتك التقنية</h2>
              <p className="text-sm opacity-90 mb-4">
                اكتشف مجموعة منتجاتنا المبتكرة التي تلبي جميع متطلباتك
              </p>
              <div className="flex space-x-3 space-x-reverse">
                <button className="bg-white text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors text-sm">
                  تجربة مجانية
                </button>
                <button className="border border-white text-white px-4 py-2 rounded-lg font-medium hover:bg-white hover:text-blue-600 transition-colors text-sm">
                  المزيد من التفاصيل
                </button>
              </div>
            </div>
            <div className="absolute -left-6 -bottom-6 w-24 h-24 bg-white bg-opacity-10 rounded-full"></div>
            <div className="absolute -right-4 -top-4 w-16 h-16 bg-white bg-opacity-10 rounded-full"></div>
          </div>
        </div>

        {/* More Sponsored Content */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">محتوى إضافي مدعوم</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <span className="bg-[#EC4E20] text-white text-xs font-bold px-2 py-1 rounded-full flex items-center">
                  <Tag className="h-3 w-3 ml-1" />
                  مدفوع
                </span>
                <span className="text-xs text-gray-500 mr-2">برعاية شركة التقنية المتقدمة</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">
                دورة تدريبية في البرمجة بخصم 80%
              </h3>
              <p className="text-sm text-gray-600 mb-2">
                تعلم البرمجة من الصفر حتى الاحتراف مع خبراء المجال
              </p>
              <button className="text-[#EC4E20] hover:text-[#FF9505] text-sm font-medium">
                سجل الآن →
              </button>
            </div>
            
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <span className="bg-[#EC4E20] text-white text-xs font-bold px-2 py-1 rounded-full flex items-center">
                  <Tag className="h-3 w-3 ml-1" />
                  مدفوع
                </span>
                <span className="text-xs text-gray-500 mr-2">برعاية بنك الاستثمار</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">
                حلول استثمارية مبتكرة بعوائد مضمونة
              </h3>
              <p className="text-sm text-gray-600 mb-2">
                اكتشف فرص الاستثمار الآمنة مع ضمان العوائد المجزية
              </p>
              <button className="text-[#EC4E20] hover:text-[#FF9505] text-sm font-medium">
                اعرف المزيد →
              </button>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
      <SignInModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
}