import { 
  Brain, 
  Smartphone, 
  Code, 
  Rocket, 
  Shield, 
  Gamepad2, 
  Cloud, 
  Cpu 
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";

const technologyCategories = [
  {
    id: 'ai',
    name: 'الذكاء الاصطناعي',
    nameAr: 'الذكاء الاصطناعي',
    icon: Brain,
    description: 'آخر التطورات في مجال الذكاء الاصطناعي والتعلم الآلي',
    articles: [
      { title: 'ChatGPT يطلق تحديثات جديدة لتحسين الأداء', source: 'تك عربي' },
      { title: 'شركة عربية تطور نموذج ذكاء اصطناعي للغة العربية', source: 'الذكاء الاصطناعي العربي' },
      { title: 'تطبيقات الذكاء الاصطناعي في الطب تثور المجال الصحي', source: 'مجلة التقنية' }
    ]
  },
  {
    id: 'smartphones',
    name: 'الهواتف الذكية',
    nameAr: 'الهواتف الذكية', 
    icon: Smartphone,
    description: 'أحدث إصدارات الهواتف الذكية والمراجعات التقنية',
    articles: [
      { title: 'سامسونج تكشف عن Galaxy S24 بمزايا ذكاء اصطناعي متطورة', source: 'موبايل عربي' },
      { title: 'آيفون 15 برو ماكس: مراجعة شاملة للمواصفات والأداء', source: 'آي فون عربي' },
      { title: 'هواوي تعود بقوة بهاتف جديد يدعم شبكات 5G', source: 'هواوي نيوز' }
    ]
  },
  {
    id: 'software',
    name: 'البرمجيات',
    nameAr: 'البرمجيات',
    icon: Code,
    description: 'تطوير البرمجيات ولغات البرمجة والأدوات الحديثة',
    articles: [
      { title: 'مايكروسوفت تطلق تحديثات جديدة لـ Visual Studio 2024', source: 'مطورين عرب' },
      { title: 'React 19 يقدم مزايا جديدة لتطوير الواجهات', source: 'ويب ديف عربي' },
      { title: 'Python يحتفظ بصدارة لغات البرمجة الأكثر شعبية', source: 'كود عربي' }
    ]
  },
  {
    id: 'startups',
    name: 'الشركات الناشئة',
    nameAr: 'الشركات الناشئة',
    icon: Rocket,
    description: 'أخبار الشركات الناشئة والاستثمارات التقنية',
    articles: [
      { title: 'شركة ناشئة سعودية تحصل على تمويل بقيمة 50 مليون دولار', source: 'ستارت أب عربي' },
      { title: 'منصة إماراتية للتجارة الإلكترونية تتوسع في المنطقة', source: 'ريادة أعمال' },
      { title: 'صندوق استثمار قطري يطلق برنامج لدعم الشركات التقنية', source: 'استثمار تقني' }
    ]
  },
  {
    id: 'cybersecurity',
    name: 'الأمن السيبراني',
    nameAr: 'الأمن السيبراني',
    icon: Shield,
    description: 'أمان المعلومات والحماية من التهديدات الإلكترونية',
    articles: [
      { title: 'تزايد الهجمات السيبرانية في المنطقة العربية بنسبة 40%', source: 'أمن سيبراني' },
      { title: 'الإمارات تطلق استراتيجية وطنية جديدة للأمن السيبراني', source: 'حكومة رقمية' },
      { title: 'أدوات جديدة لحماية الشركات من فيروسات الفدية', source: 'حماية تقنية' }
    ]
  },
  {
    id: 'games',
    name: 'الألعاب',
    nameAr: 'الألعاب',
    icon: Gamepad2,
    description: 'صناعة الألعاب والرياضات الإلكترونية',
    articles: [
      { title: 'السعودية تستثمر مليارات الدولارات في صناعة الألعاب', source: 'جيمنج عربي' },
      { title: 'بطولة عربية للرياضات الإلكترونية بجوائز قياسية', source: 'إي سبورت' },
      { title: 'استوديو لبناني يطور لعبة تحاكي التراث العربي', source: 'ألعاب عربية' }
    ]
  },
  {
    id: 'cloud',
    name: 'الحوسبة السحابية',
    nameAr: 'الحوسبة السحابية',
    icon: Cloud,
    description: 'خدمات السحابة والبنية التحتية الرقمية',
    articles: [
      { title: 'أمازون تفتتح مراكز بيانات جديدة في الشرق الأوسط', source: 'كلاود عربي' },
      { title: 'مايكروسوفت تطلق خدمات Azure باللغة العربية', source: 'سحابة تقنية' },
      { title: 'الحكومات العربية تتجه نحو الحلول السحابية', source: 'تحول رقمي' }
    ]
  },
  {
    id: 'hardware',
    name: 'الأجهزة',
    nameAr: 'الأجهزة',
    icon: Cpu,
    description: 'معالجات ومكونات الحاسوب والأجهزة الإلكترونية',
    articles: [
      { title: 'إنتل تكشف عن معالجات جديدة بتقنية 3 نانومتر', source: 'هاردوير عربي' },
      { title: 'إنفيديا تطلق كروت رسومية متخصصة للذكاء الاصطناعي', source: 'جرافيكس نيوز' },
      { title: 'AMD تنافس بمعالجات جديدة عالية الأداء', source: 'بروسيسور نيوز' }
    ]
  }
];

export function TechnologyColumns() {
  const { data: allNews = [] } = useQuery({
    queryKey: ['/api/news'],
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {technologyCategories.map((category) => {
        const IconComponent = category.icon;
        
        const latestNews = Array.isArray(allNews) ? allNews
          .filter((article: any) => article.categoryId === 3)
          .slice(0, 3) : [];
        
        return (
          <div key={category.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center mb-4">
              <IconComponent className="h-6 w-6 text-[#EC4E20] ml-3" />
              <h2 className="text-lg font-semibold text-gray-900">{category.name}</h2>
            </div>
            
            <p className="text-sm text-gray-600 mb-4">{category.description}</p>
            
            <div className="space-y-3">
              {latestNews.length > 0 ? (
                latestNews.map((article: any) => (
                  <a 
                    key={article.id}
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block border-b border-gray-100 pb-3 last:border-0 last:pb-0 hover:bg-gray-50 p-2 rounded transition-colors"
                  >
                    <h3 className="text-sm font-medium text-gray-900 mb-1 line-clamp-2">{article.title}</h3>
                    <p className="text-xs text-gray-500">{article.source}</p>
                  </a>
                ))
              ) : (
                category.articles.map((article, index) => (
                  <div key={index} className="border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                    <h3 className="text-sm font-medium text-gray-900 mb-1">{article.title}</h3>
                    <p className="text-xs text-gray-500">{article.source}</p>
                  </div>
                ))
              )}
            </div>
            
          </div>
        );
      })}
    </div>
  );
}