import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { SignInModal } from "../components/SignInModal";
import { useState } from "react";
import { Settings, Plus, X, Save, TrendingUp, Calendar, Globe } from "lucide-react";

interface CategoryPreference {
  id: string;
  name: string;
  icon: string;
  isSelected: boolean;
  sources: string[];
}

export default function DashboardPage() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isEditingPreferences, setIsEditingPreferences] = useState(false);
  const [categories, setCategories] = useState<CategoryPreference[]>([
    { id: 'sports', name: 'رياضة', icon: '⚽', isSelected: true, sources: ['الرياضة السعودية', 'بي إن سبورت', 'العربية'] },
    { id: 'tech', name: 'تكنولوجيا', icon: '💻', isSelected: true, sources: ['التقنية', 'عالم التقنية', 'تك كرنش'] },
    { id: 'business', name: 'أعمال', icon: '💼', isSelected: false, sources: ['الاقتصادية', 'العربية للأعمال', 'بلومبرغ'] },
    { id: 'health', name: 'صحة', icon: '🏥', isSelected: true, sources: ['وزارة الصحة', 'صحتك', 'الطبي'] },
    { id: 'culture', name: 'ثقافة', icon: '🎭', isSelected: false, sources: ['الثقافة', 'أدب وفن', 'المشهد الثقافي'] },
    { id: 'science', name: 'علوم', icon: '🔬', isSelected: false, sources: ['العلوم للعموم', 'ناشيونال جيوغرافيك', 'ساينس'] }
  ]);

  const personalizedNews = [
    {
      id: 1,
      title: 'الهلال يحقق فوزاً كاسحاً في الدوري السعودي',
      excerpt: 'فاز نادي الهلال على ضيفه بنتيجة 3-0 في مباراة مثيرة شهدت أداءً متميزاً...',
      source: 'الرياضة السعودية',
      category: 'رياضة',
      time: 'منذ ساعة',
      image: 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=300&h=200&fit=crop'
    },
    {
      id: 2,
      title: 'تطوير تقنية جديدة للذكاء الاصطناعي في السعودية',
      excerpt: 'أعلنت جامعة الملك عبدالعزيز عن تطوير نظام ذكي جديد يمكنه تحليل البيانات...',
      source: 'التقنية',
      category: 'تكنولوجيا',
      time: 'منذ 3 ساعات',
      image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=300&h=200&fit=crop'
    },
    {
      id: 3,
      title: 'نصائح طبية مهمة للوقاية من الأمراض الموسمية',
      excerpt: 'يقدم الأطباء مجموعة من النصائح المهمة لتجنب الإصابة بالأمراض الموسمية...',
      source: 'صحتك',
      category: 'صحة',
      time: 'منذ 5 ساعات',
      image: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=300&h=200&fit=crop'
    }
  ];

  const toggleCategory = (categoryId: string) => {
    setCategories(prev => prev.map(cat => 
      cat.id === categoryId ? { ...cat, isSelected: !cat.isSelected } : cat
    ));
  };

  const savePreferences = () => {
    setIsEditingPreferences(false);
    // Here you would save to backend
    console.log('Saved preferences:', categories);
  };

  return (
    <div className="bg-gray-100 min-h-screen" dir="rtl">
      <Header onOpenAuth={() => setIsAuthModalOpen(true)} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Welcome Section */}
        <section className="mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">أهلاً بك في لوحة الأخبار المخصصة</h1>
                <p className="text-gray-600">تابع آخر الأخبار المخصصة حسب اهتماماتك</p>
              </div>
              <button 
                onClick={() => setIsEditingPreferences(!isEditingPreferences)}
                className="flex items-center px-4 py-2 bg-[#EC4E20] text-white rounded-md hover:bg-[#FF9505] transition-colors"
              >
                <Settings className="h-5 w-5 ml-2" />
                تخصيص التفضيلات
              </button>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Personalized News Feed */}
            <section className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <TrendingUp className="h-5 w-5 text-[#EC4E20] ml-2" />
                أخبارك المخصصة
              </h2>
              
              <div className="space-y-6">
                {personalizedNews.map((news) => (
                  <div key={news.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
                    <div className="flex gap-4">
                      <img 
                        src={news.image} 
                        alt={news.title}
                        className="w-24 h-24 object-cover rounded-lg flex-shrink-0"
                      />
                      <div className="flex-1">
                        <div className="flex items-center mb-2">
                          <span className="bg-[#EC4E20] text-white text-xs px-2 py-1 rounded-full ml-2">
                            {news.category}
                          </span>
                          <span className="text-xs text-gray-500">{news.source} • {news.time}</span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2 hover:text-[#EC4E20] cursor-pointer">
                          {news.title}
                        </h3>
                        <p className="text-gray-600 text-sm">{news.excerpt}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Preferences Panel */}
            {isEditingPreferences && (
              <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">تخصيص الاهتمامات</h3>
                  <button 
                    onClick={() => setIsEditingPreferences(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                
                <div className="space-y-3 mb-4">
                  {categories.map((category) => (
                    <label key={category.id} className="flex items-center p-3 border border-gray-200 rounded-lg hover:border-[#EC4E20] cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={category.isSelected}
                        onChange={() => toggleCategory(category.id)}
                        className="ml-3 text-[#EC4E20] focus:ring-[#EC4E20]" 
                      />
                      <span className="text-lg ml-2">{category.icon}</span>
                      <span className="text-sm font-medium">{category.name}</span>
                    </label>
                  ))}
                </div>
                
                <button 
                  onClick={savePreferences}
                  className="w-full bg-[#EC4E20] text-white py-2 rounded-md hover:bg-[#FF9505] transition-colors flex items-center justify-center"
                >
                  <Save className="h-4 w-4 ml-2" />
                  حفظ التفضيلات
                </button>
              </div>
            )}

            {/* Quick Stats */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">إحصائيات سريعة</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">أخبار اليوم</span>
                  <span className="font-semibold text-[#EC4E20]">24</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">مصادر متتبعة</span>
                  <span className="font-semibold text-[#EC4E20]">9</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">فئات مفعلة</span>
                  <span className="font-semibold text-[#EC4E20]">{categories.filter(cat => cat.isSelected).length}</span>
                </div>
              </div>
            </div>

            {/* Today's Events */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Calendar className="h-5 w-5 text-[#EC4E20] ml-2" />
                فعاليات اليوم
              </h3>
              <div className="space-y-3">
                <div className="border-r-4 border-[#EC4E20] pr-3">
                  <h4 className="text-sm font-medium text-gray-900">مؤتمر التقنية السعودي</h4>
                  <p className="text-xs text-gray-500">2:00 مساءً - الرياض</p>
                </div>
                <div className="border-r-4 border-blue-500 pr-3">
                  <h4 className="text-sm font-medium text-gray-900">مباراة الهلال والنصر</h4>
                  <p className="text-xs text-gray-500">8:00 مساءً - الرياض</p>
                </div>
                <div className="border-r-4 border-green-500 pr-3">
                  <h4 className="text-sm font-medium text-gray-900">معرض الصحة والطب</h4>
                  <p className="text-xs text-gray-500">10:00 صباحاً - جدة</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
      <SignInModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
}