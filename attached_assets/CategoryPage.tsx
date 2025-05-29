import React from 'react';
import { Trophy, Laptop, Film, LineChart, Youtube, Tag, Newspaper, BoxIcon } from 'lucide-react';
interface SubCategory {
  id: string;
  name: string;
  icon: BoxIcon;
  description: string;
}
const categoryData: Record<string, {
  title: string;
  description: string;
  subCategories: SubCategory[];
}> = {
  رياضة: {
    title: 'رياضة',
    description: 'آخر الأخبار والتحليلات الرياضية من جميع أنحاء العالم العربي',
    subCategories: [{
      id: 'football',
      name: 'كرة القدم',
      icon: Trophy,
      description: 'الدوريات العربية والعالمية'
    }, {
      id: 'basketball',
      name: 'كرة السلة',
      icon: Trophy,
      description: 'دوري السلة العربي والـ NBA'
    }, {
      id: 'tennis',
      name: 'التنس',
      icon: Trophy,
      description: 'بطولات التنس العالمية'
    }, {
      id: 'olympic',
      name: 'الألعاب الأولمبية',
      icon: Trophy,
      description: 'أخبار الألعاب الأولمبية'
    }, {
      id: 'martial-arts',
      name: 'الفنون القتالية',
      icon: Trophy,
      description: 'المصارعة والملاكمة والفنون القتالية'
    }, {
      id: 'volleyball',
      name: 'الكرة الطائرة',
      icon: Trophy,
      description: 'منافسات الكرة الطائرة'
    }, {
      id: 'athletics',
      name: 'ألعاب القوى',
      icon: Trophy,
      description: 'سباقات وألعاب القوى'
    }, {
      id: 'swimming',
      name: 'السباحة',
      icon: Trophy,
      description: 'بطولات السباحة والرياضات المائية'
    }]
  },
  تكنولوجيا: {
    title: 'تكنولوجيا',
    description: 'أحدث التطورات التكنولوجية وأخبار التقنية في العالم العربي',
    subCategories: [{
      id: 'ai',
      name: 'الذكاء الاصطناعي',
      icon: Laptop,
      description: 'تطورات وتطبيقات الذكاء الاصطناعي'
    }, {
      id: 'mobile',
      name: 'الهواتف الذكية',
      icon: Laptop,
      description: 'أحدث الهواتف والتطبيقات'
    }, {
      id: 'software',
      name: 'البرمجيات',
      icon: Laptop,
      description: 'تطوير البرمجيات والتطبيقات'
    }, {
      id: 'startups',
      name: 'الشركات الناشئة',
      icon: Laptop,
      description: 'أخبار الشركات التقنية الناشئة'
    }, {
      id: 'cybersecurity',
      name: 'الأمن السيبراني',
      icon: Laptop,
      description: 'أمن المعلومات والحماية الرقمية'
    }, {
      id: 'gaming',
      name: 'الألعاب',
      icon: Laptop,
      description: 'صناعة الألعاب والترفيه الرقمي'
    }, {
      id: 'cloud',
      name: 'الحوسبة السحابية',
      icon: Laptop,
      description: 'خدمات وحلول السحابة'
    }, {
      id: 'gadgets',
      name: 'الأجهزة',
      icon: Laptop,
      description: 'أحدث الأجهزة والمعدات التقنية'
    }]
  },
  ترفيه: {
    title: 'ترفيه',
    description: 'أخبار الفن والترفيه في العالم العربي',
    subCategories: [{
      id: 'cinema',
      name: 'سينما',
      icon: Film,
      description: 'أحدث الأفلام العربية والعالمية'
    }, {
      id: 'tv',
      name: 'تلفزيون',
      icon: Film,
      description: 'المسلسلات والبرامج التلفزيونية'
    }, {
      id: 'music',
      name: 'موسيقى',
      icon: Film,
      description: 'أخبار الموسيقى والحفلات'
    }, {
      id: 'celebrities',
      name: 'مشاهير',
      icon: Film,
      description: 'أخبار المشاهير والنجوم'
    }, {
      id: 'theater',
      name: 'مسرح',
      icon: Film,
      description: 'العروض المسرحية والفعاليات'
    }, {
      id: 'art',
      name: 'فنون',
      icon: Film,
      description: 'المعارض والفنون التشكيلية'
    }, {
      id: 'events',
      name: 'فعاليات',
      icon: Film,
      description: 'المهرجانات والفعاليات الترفيهية'
    }, {
      id: 'streaming',
      name: 'بث رقمي',
      icon: Film,
      description: 'منصات البث والمحتوى الرقمي'
    }]
  },
  أعمال: {
    title: 'أعمال',
    description: 'آخر المستجدات في عالم المال والأعمال',
    subCategories: [{
      id: 'markets',
      name: 'أسواق المال',
      icon: LineChart,
      description: 'البورصات والأسواق المالية'
    }, {
      id: 'companies',
      name: 'شركات',
      icon: LineChart,
      description: 'أخبار الشركات والمؤسسات'
    }, {
      id: 'economy',
      name: 'اقتصاد',
      icon: LineChart,
      description: 'التحليلات الاقتصادية'
    }, {
      id: 'real-estate',
      name: 'عقارات',
      icon: LineChart,
      description: 'سوق العقارات والاستثمار'
    }, {
      id: 'energy',
      name: 'طاقة',
      icon: LineChart,
      description: 'قطاع النفط والطاقة'
    }, {
      id: 'finance',
      name: 'تمويل',
      icon: LineChart,
      description: 'البنوك والخدمات المالية'
    }, {
      id: 'entrepreneurship',
      name: 'ريادة أعمال',
      icon: LineChart,
      description: 'المشاريع الناشئة والابتكار'
    }, {
      id: 'trade',
      name: 'تجارة',
      icon: LineChart,
      description: 'التجارة والاستيراد والتصدير'
    }]
  },
  يوتيوب: {
    title: 'يوتيوب',
    description: 'أبرز المحتويات العربية على يوتيوب',
    subCategories: [{
      id: 'vlogs',
      name: 'فلوقات',
      icon: Youtube,
      description: 'يوميات وتجارب المؤثرين'
    }, {
      id: 'gaming',
      name: 'ألعاب',
      icon: Youtube,
      description: 'محتوى الألعاب والبث المباشر'
    }, {
      id: 'education',
      name: 'تعليم',
      icon: Youtube,
      description: 'القنوات التعليمية'
    }, {
      id: 'cooking',
      name: 'طبخ',
      icon: Youtube,
      description: 'وصفات وقنوات الطبخ'
    }, {
      id: 'tech-reviews',
      name: 'مراجعات تقنية',
      icon: Youtube,
      description: 'مراجعات الأجهزة والتقنيات'
    }, {
      id: 'lifestyle',
      name: 'نمط حياة',
      icon: Youtube,
      description: 'محتوى الحياة اليومية'
    }, {
      id: 'comedy',
      name: 'كوميديا',
      icon: Youtube,
      description: 'المحتوى الكوميدي والترفيهي'
    }, {
      id: 'sports',
      name: 'رياضة',
      icon: Youtube,
      description: 'القنوات الرياضية والتحليلية'
    }]
  },
  عروض: {
    title: 'عروض',
    description: 'أفضل العروض والتخفيضات في العالم العربي',
    subCategories: [{
      id: 'electronics',
      name: 'إلكترونيات',
      icon: Tag,
      description: 'عروض الأجهزة الإلكترونية'
    }, {
      id: 'fashion',
      name: 'أزياء',
      icon: Tag,
      description: 'تخفيضات الملابس والأزياء'
    }, {
      id: 'travel',
      name: 'سفر',
      icon: Tag,
      description: 'عروض الطيران والفنادق'
    }, {
      id: 'food',
      name: 'مطاعم',
      icon: Tag,
      description: 'عروض المطاعم والمقاهي'
    }, {
      id: 'beauty',
      name: 'تجميل',
      icon: Tag,
      description: 'عروض مستحضرات التجميل'
    }, {
      id: 'furniture',
      name: 'أثاث',
      icon: Tag,
      description: 'تخفيضات الأثاث والمفروشات'
    }, {
      id: 'sports',
      name: 'رياضة',
      icon: Tag,
      description: 'عروض المعدات الرياضية'
    }, {
      id: 'auto',
      name: 'سيارات',
      icon: Tag,
      description: 'عروض السيارات وقطع الغيار'
    }]
  },
  أخبار: {
    title: 'أخبار',
    description: 'آخر الأخبار والمستجدات في العالم العربي',
    subCategories: [{
      id: 'politics',
      name: 'سياسة',
      icon: Newspaper,
      description: 'الأخبار السياسية والدبلوماسية'
    }, {
      id: 'local',
      name: 'محلية',
      icon: Newspaper,
      description: 'الأخبار المحلية والإقليمية'
    }, {
      id: 'international',
      name: 'دولية',
      icon: Newspaper,
      description: 'الأخبار العالمية'
    }, {
      id: 'society',
      name: 'مجتمع',
      icon: Newspaper,
      description: 'أخبار المجتمع والقضايا الاجتماعية'
    }, {
      id: 'health',
      name: 'صحة',
      icon: Newspaper,
      description: 'الأخبار الصحية والطبية'
    }, {
      id: 'education',
      name: 'تعليم',
      icon: Newspaper,
      description: 'أخبار التعليم والجامعات'
    }, {
      id: 'environment',
      name: 'بيئة',
      icon: Newspaper,
      description: 'الأخبار البيئية والمناخية'
    }, {
      id: 'science',
      name: 'علوم',
      icon: Newspaper,
      description: 'الاكتشافات والأخبار العلمية'
    }]
  }
};
interface CategoryPageProps {
  category: string;
}
export const CategoryPage: React.FC<CategoryPageProps> = ({
  category
}) => {
  const data = categoryData[category];
  if (!data) return null;
  return <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#EC4E20] mb-2">{data.title}</h1>
        <p className="text-gray-600">{data.description}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {data.subCategories.map(subCategory => {
        const Icon = subCategory.icon;
        return <div key={subCategory.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center mb-4">
                <Icon className="h-6 w-6 text-[#EC4E20] ml-3" />
                <h3 className="text-lg font-medium text-gray-900">
                  {subCategory.name}
                </h3>
              </div>
              <p className="text-gray-600 text-sm">{subCategory.description}</p>
              <button className="mt-4 text-[#EC4E20] hover:text-[#FF9505] text-sm font-medium">
                عرض المزيد ←
              </button>
            </div>;
      })}
      </div>
    </div>;
};