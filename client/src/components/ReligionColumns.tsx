import { 
  BookOpen, 
  Scroll, 
  Scale, 
  Mic, 
  Calendar, 
  Heart, 
  GraduationCap, 
  MessageSquare 
} from "lucide-react";

const religionCategories = [
  {
    id: 'quran',
    name: 'القرآن الكريم',
    nameAr: 'القرآن الكريم',
    icon: BookOpen,
    description: 'تلاوات وتفسير وعلوم القرآن الكريم',
    articles: [
      { title: 'تفسير سورة البقرة - الآيات من 1 إلى 10', source: 'موقع التفسير' },
      { title: 'قراءة جديدة للشيخ ماهر المعيقلي من سورة الرحمن', source: 'الحرم المكي' },
      { title: 'علوم القرآن: أسباب النزول وأثرها في التفسير', source: 'الأزهر الشريف' }
    ]
  },
  {
    id: 'hadith',
    name: 'الحديث الشريف',
    nameAr: 'الحديث الشريف', 
    icon: Scroll,
    description: 'أحاديث نبوية شريفة وشروحاتها',
    articles: [
      { title: 'شرح حديث "إنما الأعمال بالنيات" - دروس وعبر', source: 'دار الحديث' },
      { title: 'الأربعون النووية: شرح مبسط للحديث العاشر', source: 'الإمام النووي' },
      { title: 'صحيح البخاري: كتاب الصلاة - أحاديث مختارة', source: 'دار السلام' }
    ]
  },
  {
    id: 'fiqh',
    name: 'الفقه الإسلامي',
    nameAr: 'الفقه الإسلامي',
    icon: Scale,
    description: 'أحكام شرعية ومسائل فقهية معاصرة',
    articles: [
      { title: 'أحكام الصيام في الإسلام - دليل شامل', source: 'دار الإفتاء' },
      { title: 'فقه المعاملات المالية في العصر الحديث', source: 'المجمع الفقهي' },
      { title: 'أحكام الزكاة وحساب النصاب للعام الحالي', source: 'بيت الزكاة' }
    ]
  },
  {
    id: 'lectures',
    name: 'المحاضرات',
    nameAr: 'المحاضرات',
    icon: Mic,
    description: 'محاضرات دينية ودروس من العلماء',
    articles: [
      { title: 'محاضرة "التوبة النصوح" للدكتور عمر عبد الكافي', source: 'قناة الرسالة' },
      { title: 'درس مباشر: أسماء الله الحسنى مع الشيخ محمد راتب النابلسي', source: 'الجزيرة مباشر' },
      { title: 'محاضرة "الصبر في القرآن" للشيخ مشاري العفاسي', source: 'المنبر الإسلامي' }
    ]
  },
  {
    id: 'events',
    name: 'الفعاليات الدينية',
    nameAr: 'الفعاليات الدينية',
    icon: Calendar,
    description: 'مناسبات وفعاليات إسلامية',
    articles: [
      { title: 'الاحتفال بذكرى المولد النبوي الشريف في العالم الإسلامي', source: 'وكالة الأنباء الإسلامية' },
      { title: 'فعاليات شهر رمضان المبارك في المساجد الكبرى', source: 'وزارة الأوقاف' },
      { title: 'مؤتمر دولي حول "الوسطية في الإسلام" بالقاهرة', source: 'الأزهر الشريف' }
    ]
  },
  {
    id: 'ethics',
    name: 'الأخلاق والقيم',
    nameAr: 'الأخلاق والقيم',
    icon: Heart,
    description: 'تعاليم إسلامية حول الأخلاق والقيم',
    articles: [
      { title: 'الصدق في القول والعمل - منهج إسلامي', source: 'موقع الأخلاق' },
      { title: 'بر الوالدين في الإسلام: حقوق وواجبات', source: 'دار القاسم' },
      { title: 'العدل في الإسلام: مبادئ وتطبيقات', source: 'مركز الدراسات الإسلامية' }
    ]
  },
  {
    id: 'education',
    name: 'التعليم الديني',
    nameAr: 'التعليم الديني',
    icon: GraduationCap,
    description: 'برامج تعليمية ومناهج دينية',
    articles: [
      { title: 'برنامج تحفيظ القرآن للأطفال - منهج تفاعلي', source: 'جمعية تحفيظ القرآن' },
      { title: 'دورة تعليم التجويد للمبتدئين عبر الإنترنت', source: 'أكاديمية القرآن' },
      { title: 'منهج تدريس العقيدة الإسلامية في المدارس', source: 'وزارة التعليم' }
    ]
  },
  {
    id: 'dawah',
    name: 'الدعوة الإسلامية',
    nameAr: 'الدعوة الإسلامية',
    icon: MessageSquare,
    description: 'أنشطة دعوية وتوعية إسلامية',
    articles: [
      { title: 'حملة "تعرف على الإسلام" تصل إلى 50 دولة', source: 'الدعوة العالمية' },
      { title: 'ندوة حول "أساليب الدعوة في العصر الحديث"', source: 'مركز الدعوة' },
      { title: 'برنامج إذاعي جديد للتعريف بتعاليم الإسلام', source: 'إذاعة القرآن الكريم' }
    ]
  }
];

export function ReligionColumns() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {religionCategories.map((category) => {
        const IconComponent = category.icon;
        
        return (
          <div key={category.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center mb-4">
              <IconComponent className="h-6 w-6 text-[#EC4E20] ml-3" />
              <h2 className="text-lg font-semibold text-gray-900">{category.name}</h2>
            </div>
            
            <p className="text-sm text-gray-600 mb-4">{category.description}</p>
            
            <div className="space-y-3">
              {category.articles.map((article, index) => (
                <div key={index} className="border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                  <h3 className="text-sm font-medium text-gray-900 mb-1">{article.title}</h3>
                  <p className="text-xs text-gray-500">{article.source}</p>
                </div>
              ))}
            </div>
            
            <button className="mt-4 text-[#EC4E20] hover:text-[#FF9505] text-sm font-medium">
              عرض المزيد ←
            </button>
          </div>
        );
      })}
    </div>
  );
}