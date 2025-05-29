import React from 'react';
import { Building2, Users, Landmark, TreePine, PlaneTakeoff, GraduationCap, HeartPulse, ShoppingBag, Briefcase, Leaf, Factory, MapPin, Gem, DollarSign, Ship, Cloud, Mountain, Warehouse, Coffee, BoxIcon, Laptop, Trophy, Fish, Sun } from 'lucide-react';
interface CountrySubCategory {
  id: string;
  name: string;
  description: string;
  icon: BoxIcon;
}
const countryData: Record<string, {
  name: string;
  flag: string;
  description: string;
  subCategories: CountrySubCategory[];
}> = {
  السعودية: {
    name: 'السعودية',
    flag: '🇸🇦',
    description: 'آخر الأخبار والتطورات من المملكة العربية السعودية',
    subCategories: [{
      id: 'vision2030',
      name: 'رؤية 2030',
      description: 'مبادرات وتطورات رؤية المملكة 2030',
      icon: Gem
    }, {
      id: 'hajj-umrah',
      name: 'الحج والعمرة',
      description: 'أخبار وتحديثات الحج والعمرة',
      icon: BoxIcon
    }, {
      id: 'pif',
      name: 'صندوق الاستثمارات العامة',
      description: 'مشاريع واستثمارات صندوق الاستثمارات العامة',
      icon: DollarSign
    }, {
      id: 'neom',
      name: 'نيوم',
      description: 'تطورات مشروع نيوم ومدينة ذا لاين',
      icon: Building2
    }, {
      id: 'energy',
      name: 'الطاقة والنفط',
      description: 'أخبار قطاع الطاقة والنفط',
      icon: Factory
    }, {
      id: 'tourism',
      name: 'السياحة',
      description: 'وجهات سياحية ومشاريع الترفيه',
      icon: PlaneTakeoff
    }, {
      id: 'sports',
      name: 'الرياضة',
      description: 'الدوري السعودي والفعاليات الرياضية',
      icon: Users
    }, {
      id: 'economy',
      name: 'الاقتصاد',
      description: 'التطورات الاقتصادية والمالية',
      icon: Briefcase
    }]
  },
  الإمارات: {
    name: 'الإمارات',
    flag: '🇦🇪',
    description: 'آخر الأخبار والتطورات من دولة الإمارات العربية المتحدة',
    subCategories: [{
      id: 'dubai-expo',
      name: 'إكسبو دبي',
      description: 'فعاليات ومعارض إكسبو دبي',
      icon: Building2
    }, {
      id: 'space',
      name: 'برنامج الفضاء',
      description: 'مشاريع الإمارات في مجال الفضاء',
      icon: Cloud
    }, {
      id: 'finance',
      name: 'المال والأعمال',
      description: 'مركز دبي المالي العالمي والاقتصاد',
      icon: Landmark
    }, {
      id: 'tourism',
      name: 'السياحة',
      description: 'الوجهات السياحية والفعاليات',
      icon: PlaneTakeoff
    }, {
      id: 'technology',
      name: 'التكنولوجيا',
      description: 'المدن الذكية والابتكار التقني',
      icon: Briefcase
    }, {
      id: 'trade',
      name: 'التجارة',
      description: 'الموانئ والتجارة العالمية',
      icon: Ship
    }, {
      id: 'sustainability',
      name: 'الاستدامة',
      description: 'مشاريع الطاقة النظيفة والبيئة',
      icon: Leaf
    }, {
      id: 'education',
      name: 'التعليم',
      description: 'الجامعات ومراكز البحث العلمي',
      icon: GraduationCap
    }]
  },
  مصر: {
    name: 'مصر',
    flag: '🇪🇬',
    description: 'آخر الأخبار والتطورات من جمهورية مصر العربية',
    subCategories: [{
      id: 'new-capital',
      name: 'العاصمة الإدارية',
      description: 'تطورات العاصمة الإدارية الجديدة',
      icon: Building2
    }, {
      id: 'suez',
      name: 'قناة السويس',
      description: 'أخبار وإحصائيات قناة السويس',
      icon: Ship
    }, {
      id: 'tourism',
      name: 'السياحة',
      description: 'المناطق السياحية والآثار',
      icon: Mountain
    }, {
      id: 'economy',
      name: 'الاقتصاد',
      description: 'الاقتصاد المصري والاستثمارات',
      icon: DollarSign
    }, {
      id: 'agriculture',
      name: 'الزراعة',
      description: 'التنمية الزراعية ومشروعات الاستصلاح',
      icon: Leaf
    }, {
      id: 'education',
      name: 'التعليم',
      description: 'تطوير التعليم والجامعات',
      icon: GraduationCap
    }, {
      id: 'health',
      name: 'الصحة',
      description: 'المنظومة الصحية والتأمين الصحي',
      icon: HeartPulse
    }, {
      id: 'industry',
      name: 'الصناعة',
      description: 'التنمية الصناعية والمناطق الاقتصادية',
      icon: Factory
    }]
  },
  قطر: {
    name: 'قطر',
    flag: '🇶🇦',
    description: 'آخر الأخبار والتطورات من دولة قطر',
    subCategories: [{
      id: 'world-cup',
      name: 'كأس العالم',
      description: 'إرث كأس العالم والمنشآت الرياضية',
      icon: Users
    }, {
      id: 'energy',
      name: 'الطاقة',
      description: 'صناعة الغاز والطاقة',
      icon: Factory
    }, {
      id: 'finance',
      name: 'المال والاستثمار',
      description: 'الاستثمارات والمشاريع المالية',
      icon: DollarSign
    }, {
      id: 'education',
      name: 'التعليم',
      description: 'المدينة التعليمية والجامعات',
      icon: GraduationCap
    }, {
      id: 'tourism',
      name: 'السياحة',
      description: 'الوجهات السياحية والفعاليات',
      icon: PlaneTakeoff
    }, {
      id: 'technology',
      name: 'التكنولوجيا',
      description: 'المدن الذكية والابتكار',
      icon: Briefcase
    }, {
      id: 'health',
      name: 'الصحة',
      description: 'الرعاية الصحية والمستشفيات',
      icon: HeartPulse
    }, {
      id: 'culture',
      name: 'الثقافة',
      description: 'المتاحف والفعاليات الثقافية',
      icon: Landmark
    }]
  },
  الأردن: {
    name: 'الأردن',
    flag: '🇯🇴',
    description: 'آخر الأخبار والتطورات من المملكة الأردنية الهاشمية',
    subCategories: [{
      id: 'tourism',
      name: 'السياحة',
      description: 'البتراء والمواقع السياحية والأثرية',
      icon: Mountain
    }, {
      id: 'education',
      name: 'التعليم',
      description: 'الجامعات ومراكز البحث العلمي',
      icon: GraduationCap
    }, {
      id: 'health',
      name: 'الصحة',
      description: 'السياحة العلاجية والخدمات الطبية',
      icon: HeartPulse
    }, {
      id: 'technology',
      name: 'التكنولوجيا',
      description: 'قطاع تكنولوجيا المعلومات والشركات الناشئة',
      icon: Laptop
    }, {
      id: 'economy',
      name: 'الاقتصاد',
      description: 'التنمية الاقتصادية والاستثمارات',
      icon: DollarSign
    }, {
      id: 'culture',
      name: 'الثقافة',
      description: 'المهرجانات والفنون التونسية',
      icon: Landmark
    }, {
      id: 'industry',
      name: 'الصناعة',
      description: 'القطاعات الصناعية والتصدير',
      icon: Factory
    }, {
      id: 'development',
      name: 'التنمية',
      description: 'المشاريع التنموية والإصلاحات',
      icon: Building2
    }]
  },
  البحرين: {
    name: 'البحرين',
    flag: '🇧🇭',
    description: 'آخر الأخبار والتطورات من مملكة البحرين',
    subCategories: [{
      id: 'finance',
      name: 'المال والأعمال',
      description: 'المركز المالي والمصارف الإسلامية',
      icon: DollarSign
    }, {
      id: 'tourism',
      name: 'السياحة',
      description: 'الفعاليات السياحية والترفيهية',
      icon: PlaneTakeoff
    }, {
      id: 'technology',
      name: 'التكنولوجيا',
      description: 'التحول الرقمي والابتكار',
      icon: Laptop
    }, {
      id: 'sports',
      name: 'الرياضة',
      description: 'سباقات الفورمولا وان والفعاليات الرياضية',
      icon: Trophy
    }, {
      id: 'culture',
      name: 'الثقافة',
      description: 'التراث البحريني والفنون',
      icon: Landmark
    }, {
      id: 'education',
      name: 'التعليم',
      description: 'تطوير التعليم والبحث العلمي',
      icon: GraduationCap
    }, {
      id: 'energy',
      name: 'الطاقة',
      description: 'النفط والطاقة المتجددة',
      icon: Factory
    }, {
      id: 'infrastructure',
      name: 'البنية التحتية',
      description: 'مشاريع التطوير والإعمار',
      icon: Building2
    }]
  },
  تونس: {
    name: 'تونس',
    flag: '🇹🇳',
    description: 'آخر الأخبار والتطورات من الجمهورية التونسية',
    subCategories: [{
      id: 'tourism',
      name: 'السياحة',
      description: 'المواقع السياحية والشواطئ',
      icon: PlaneTakeoff
    }, {
      id: 'agriculture',
      name: 'الزراعة',
      description: 'الإنتاج الزراعي وزيت الزيتون',
      icon: Leaf
    }, {
      id: 'culture',
      name: 'الثقافة',
      description: 'المهرجانات والفنون التونسية',
      icon: Landmark
    }, {
      id: 'industry',
      name: 'الصناعة',
      description: 'الصناعات التقليدية والحديثة',
      icon: Factory
    }, {
      id: 'education',
      name: 'التعليم',
      description: 'التعليم العالي والبحث العلمي',
      icon: GraduationCap
    }, {
      id: 'technology',
      name: 'التكنولوجيا',
      description: 'قطاع تكنولوجيا المعلومات',
      icon: Laptop
    }, {
      id: 'health',
      name: 'الصحة',
      description: 'الخدمات الصحية والطبية',
      icon: HeartPulse
    }, {
      id: 'economy',
      name: 'الاقتصاد',
      description: 'التنمية الاقتصادية والاستثمار',
      icon: DollarSign
    }]
  },
  الجزائر: {
    name: 'الجزائر',
    flag: '🇩🇿',
    description: 'آخر الأخبار والتطورات من الجمهورية الجزائرية الديمقراطية الشعبية',
    subCategories: [{
      id: 'energy',
      name: 'الطاقة',
      description: 'النفط والغاز والطاقة المتجددة',
      icon: Factory
    }, {
      id: 'industry',
      name: 'الصناعة',
      description: 'التنمية الصناعية والتصنيع',
      icon: Warehouse
    }, {
      id: 'agriculture',
      name: 'الزراعة',
      description: 'التنمية الزراعية والغذائية',
      icon: Leaf
    }, {
      id: 'infrastructure',
      name: 'البنية التحتية',
      description: 'مشاريع النقل والمواصلات',
      icon: Building2
    }, {
      id: 'tourism',
      name: 'السياحة',
      description: 'السياحة الصحراوية والساحلية',
      icon: PlaneTakeoff
    }, {
      id: 'education',
      name: 'التعليم',
      description: 'التعليم العالي والبحث العلمي',
      icon: GraduationCap
    }, {
      id: 'culture',
      name: 'الثقافة',
      description: 'التراث الجزائري والفنون',
      icon: Landmark
    }, {
      id: 'technology',
      name: 'التكنولوجيا',
      description: 'التحول الرقمي والابتكار',
      icon: Laptop
    }]
  },
  'جزر القمر': {
    name: 'جزر القمر',
    flag: '🇰🇲',
    description: 'آخر الأخبار والتطورات من جمهورية القمر المتحدة',
    subCategories: [{
      id: 'agriculture',
      name: 'الزراعة',
      description: 'زراعة الفانيليا والتوابل',
      icon: Leaf
    }, {
      id: 'tourism',
      name: 'السياحة',
      description: 'السياحة البيئية والشواطئ',
      icon: PlaneTakeoff
    }, {
      id: 'fishing',
      name: 'الصيد البحري',
      description: 'الثروة السمكية والصيد',
      icon: Ship
    }, {
      id: 'culture',
      name: 'الثقافة',
      description: 'التراث القمري والفنون',
      icon: Landmark
    }, {
      id: 'education',
      name: 'التعليم',
      description: 'تطوير التعليم والمدارس',
      icon: GraduationCap
    }, {
      id: 'health',
      name: 'الصحة',
      description: 'الخدمات الصحية والطبية',
      icon: HeartPulse
    }, {
      id: 'environment',
      name: 'البيئة',
      description: 'حماية البيئة والتنوع الحيوي',
      icon: TreePine
    }, {
      id: 'development',
      name: 'التنمية',
      description: 'المشاريع التنموية والإ cooperation الدولي',
      icon: Users
    }]
  },
  جيبوتي: {
    name: 'جيبوتي',
    flag: '🇩🇯',
    description: 'آخر الأخبار والتطورات من جمهورية جيبوتي',
    subCategories: [{
      id: 'ports',
      name: 'الموانئ',
      description: 'الموانئ البحرية والتجارة',
      icon: Ship
    }, {
      id: 'logistics',
      name: 'الخدمات اللوجستية',
      description: 'النقل والخدمات اللوجستية',
      icon: Warehouse
    }, {
      id: 'tourism',
      name: 'السياحة',
      description: 'السياحة البيئية والشواطئ',
      icon: PlaneTakeoff
    }, {
      id: 'energy',
      name: 'الطاقة',
      description: 'الطاقة المتجددة والجيوحرارية',
      icon: Factory
    }, {
      id: 'infrastructure',
      name: 'البنية التحتية',
      description: 'مشاريع التطوير والإعمار',
      icon: Building2
    }, {
      id: 'education',
      name: 'التعليم',
      description: 'تطوير التعليم والتدريب',
      icon: GraduationCap
    }, {
      id: 'health',
      name: 'الصحة',
      description: 'الخدمات الصحية والطبية',
      icon: HeartPulse
    }, {
      id: 'development',
      name: 'التنمية',
      description: 'المشاريع التنموية والإغاثة',
      icon: DollarSign
    }]
  },
  سوريا: {
    name: 'سوريا',
    flag: '🇸🇾',
    description: 'آخر الأخبار والتطورات من الجمهورية العربية السورية',
    subCategories: [{
      id: 'reconstruction',
      name: 'إعادة الإعمار',
      description: 'مشاريع إعادة الإعمار والتأهيل',
      icon: Building2
    }, {
      id: 'agriculture',
      name: 'الزراعة',
      description: 'الإنتاج الزراعي والغذائي',
      icon: Leaf
    }, {
      id: 'industry',
      name: 'الصناعة',
      description: 'القطاعات الصناعية والحرفية',
      icon: Factory
    }, {
      id: 'heritage',
      name: 'التراث',
      description: 'المواقع الأثرية والتراثية',
      icon: Landmark
    }, {
      id: 'education',
      name: 'التعليم',
      description: 'إعادة تأهيل المدارس والجامعات',
      icon: GraduationCap
    }, {
      id: 'health',
      name: 'الصحة',
      description: 'الخدمات الصحية والطبية',
      icon: HeartPulse
    }, {
      id: 'culture',
      name: 'الثقافة',
      description: 'الفنون والثقافة السورية',
      icon: Users
    }, {
      id: 'development',
      name: 'التنمية',
      description: 'مشاريع التنمية والتعافي',
      icon: DollarSign
    }]
  },
  الصومال: {
    name: 'الصومال',
    flag: '🇸🇴',
    description: 'آخر الأخبار والتطورات من جمهورية الصومال الفيدرالية',
    subCategories: [{
      id: 'development',
      name: 'التنمية',
      description: 'مشاريع التنمية وإعادة الإعمار',
      icon: Building2
    }, {
      id: 'agriculture',
      name: 'الزراعة',
      description: 'التنمية الزراعية والثروة الحيوانية',
      icon: Leaf
    }, {
      id: 'fishing',
      name: 'الصيد البحري',
      description: 'تطوير قطاع الصيد البحري',
      icon: Ship
    }, {
      id: 'education',
      name: 'التعليم',
      description: 'تطوير التعليم والمدارس',
      icon: GraduationCap
    }, {
      id: 'health',
      name: 'الصحة',
      description: 'الخدمات الصحية والطبية',
      icon: HeartPulse
    }, {
      id: 'infrastructure',
      name: 'البنية التحتية',
      description: 'مشاريع البنية التحتية',
      icon: Warehouse
    }, {
      id: 'youth',
      name: 'الشباب',
      description: 'تمكين الشباب والتدريب',
      icon: Users
    }, {
      id: 'economy',
      name: 'الاقتصاد',
      description: 'التنمية الاقتصادية والاستثمار',
      icon: DollarSign
    }]
  },
  العراق: {
    name: 'العراق',
    flag: '🇮🇶',
    description: 'آخر الأخبار والتطورات من جمهورية العراق',
    subCategories: [{
      id: 'energy',
      name: 'الطاقة',
      description: 'النفط والغاز والكهرباء',
      icon: Factory
    }, {
      id: 'reconstruction',
      name: 'إعادة الإعمار',
      description: 'مشاريع إعادة الإعمار والتأهيل',
      icon: Building2
    }, {
      id: 'heritage',
      name: 'التراث',
      description: 'المواقع الأثرية والتراثية',
      icon: Landmark
    }, {
      id: 'agriculture',
      name: 'الزراعة',
      description: 'تطوير القطاع الزراعي',
      icon: Leaf
    }, {
      id: 'education',
      name: 'التعليم',
      description: 'التعليم العالي والبحث العلمي',
      icon: GraduationCap
    }, {
      id: 'industry',
      name: 'الصناعة',
      description: 'التنمية الصناعية والتصنيع',
      icon: Warehouse
    }, {
      id: 'technology',
      name: 'التكنولوجيا',
      description: 'التحول الرقمي والابتكار',
      icon: Laptop
    }, {
      id: 'health',
      name: 'الصحة',
      description: 'تطوير القطاع الصحي',
      icon: HeartPulse
    }]
  },
  عُمان: {
    name: 'عُمان',
    flag: '🇴🇲',
    description: 'آخر الأخبار والتطورات من سلطنة عُمان',
    subCategories: [{
      id: 'tourism',
      name: 'السياحة',
      description: 'السياحة البيئية والثقافية',
      icon: PlaneTakeoff
    }, {
      id: 'energy',
      name: 'الطاقة',
      description: 'النفط والغاز والطاقة المتجددة',
      icon: Factory
    }, {
      id: 'ports',
      name: 'الموانئ',
      description: 'الموانئ والتجارة البحرية',
      icon: Ship
    }, {
      id: 'technology',
      name: 'التكنولوجيا',
      description: 'التحول الرقمي والابتكار',
      icon: Laptop
    }, {
      id: 'culture',
      name: 'الثقافة',
      description: 'التراث العماني والفنون',
      icon: Landmark
    }, {
      id: 'education',
      name: 'التعليم',
      description: 'التعليم العالي والبحث العلمي',
      icon: GraduationCap
    }, {
      id: 'fisheries',
      name: 'الثروة السمكية',
      description: 'تطوير قطاع الأسماك',
      icon: Fish
    }, {
      id: 'development',
      name: 'التنمية',
      description: 'رؤية عمان 2040',
      icon: DollarSign
    }]
  },
  فلسطين: {
    name: 'فلسطين',
    flag: '🇵🇸',
    description: 'آخر الأخبار والتطورات من دولة فلسطين',
    subCategories: [{
      id: 'development',
      name: 'التنمية',
      description: 'مشاريع التنمية والإعمار',
      icon: Building2
    }, {
      id: 'education',
      name: 'التعليم',
      description: 'التعليم والجامعات الفلسطينية',
      icon: GraduationCap
    }, {
      id: 'technology',
      name: 'التكنولوجيا',
      description: 'الشركات الناشئة والابتكار',
      icon: Laptop
    }, {
      id: 'agriculture',
      name: 'الزراعة',
      description: 'الإنتاج الزراعي والزيتون',
      icon: Leaf
    }, {
      id: 'culture',
      name: 'الثقافة',
      description: 'التراث الفلسطيني والفنون',
      icon: Landmark
    }, {
      id: 'health',
      name: 'الصحة',
      description: 'الخدمات الصحية والطبية',
      icon: HeartPulse
    }, {
      id: 'youth',
      name: 'الشباب',
      description: 'تمكين الشباب والمبادرات',
      icon: Users
    }, {
      id: 'heritage',
      name: 'التراث',
      description: 'المواقع التاريخية والأثرية',
      icon: MapPin
    }]
  },
  الكويت: {
    name: 'الكويت',
    flag: '🇰🇼',
    description: 'آخر الأخبار والتطورات من دولة الكويت',
    subCategories: [{
      id: 'energy',
      name: 'الطاقة',
      description: 'النفط والغاز والطاقة المتجددة',
      icon: Factory
    }, {
      id: 'finance',
      name: 'المال والأعمال',
      description: 'القطاع المصرفي والاستثمار',
      icon: DollarSign
    }, {
      id: 'development',
      name: 'التنمية',
      description: 'رؤية الكويت 2035',
      icon: Building2
    }, {
      id: 'education',
      name: 'التعليم',
      description: 'التعليم والبحث العلمي',
      icon: GraduationCap
    }, {
      id: 'health',
      name: 'الصحة',
      description: 'الرعاية الصحية والمستشفيات',
      icon: HeartPulse
    }, {
      id: 'culture',
      name: 'الثقافة',
      description: 'الفنون والتراث الكويتي',
      icon: Landmark
    }, {
      id: 'technology',
      name: 'التكنولوجيا',
      description: 'التحول الرقمي والابتكار',
      icon: Laptop
    }, {
      id: 'environment',
      name: 'البيئة',
      description: 'حماية البيئة والتنمية المستدامة',
      icon: Leaf
    }]
  },
  لبنان: {
    name: 'لبنان',
    flag: '🇱🇧',
    description: 'آخر الأخبار والتطورات من الجمهورية اللبنانية',
    subCategories: [{
      id: 'economy',
      name: 'الاقتصاد',
      description: 'التعافي الاقتصادي والإصلاحات',
      icon: DollarSign
    }, {
      id: 'tourism',
      name: 'السياحة',
      description: 'السياحة والضيافة',
      icon: PlaneTakeoff
    }, {
      id: 'culture',
      name: 'الثقافة',
      description: 'الفنون والإبداع اللبناني',
      icon: Landmark
    }, {
      id: 'education',
      name: 'التعليم',
      description: 'الجامعات والتعليم العالي',
      icon: GraduationCap
    }, {
      id: 'technology',
      name: 'التكنولوجيا',
      description: 'الشركات الناشئة والابتكار',
      icon: Laptop
    }, {
      id: 'health',
      name: 'الصحة',
      description: 'القطاع الصحي والطبي',
      icon: HeartPulse
    }, {
      id: 'industry',
      name: 'الصناعة',
      description: 'الصناعات اللبنانية والتصدير',
      icon: Factory
    }, {
      id: 'agriculture',
      name: 'الزراعة',
      description: 'الإنتاج الزراعي والغذائي',
      icon: Leaf
    }]
  },
  ليبيا: {
    name: 'ليبيا',
    flag: '🇱🇾',
    description: 'آخر الأخبار والتطورات من دولة ليبيا',
    subCategories: [{
      id: 'energy',
      name: 'الطاقة',
      description: 'النفط والغاز والطاقة المتجددة',
      icon: Factory
    }, {
      id: 'reconstruction',
      name: 'إعادة الإعمار',
      description: 'مشاريع إعادة الإعمار والتأهيل',
      icon: Building2
    }, {
      id: 'infrastructure',
      name: 'البنية التحتية',
      description: 'تطوير البنية التحتية',
      icon: Warehouse
    }, {
      id: 'education',
      name: 'التعليم',
      description: 'تطوير التعليم والجامعات',
      icon: GraduationCap
    }, {
      id: 'health',
      name: 'الصحة',
      description: 'الخدمات الصحية والطبية',
      icon: HeartPulse
    }, {
      id: 'tourism',
      name: 'السياحة',
      description: 'المواقع الأثرية والسياحية',
      icon: Landmark
    }, {
      id: 'agriculture',
      name: 'الزراعة',
      description: 'التنمية الزراعية والري',
      icon: Leaf
    }, {
      id: 'development',
      name: 'التنمية',
      description: 'المشاريع التنموية والاستثمار',
      icon: DollarSign
    }]
  },
  المغرب: {
    name: 'المغرب',
    flag: '🇲🇦',
    description: 'آخر الأخبار والتطورات من المملكة المغربية',
    subCategories: [{
      id: 'industry',
      name: 'الصناعة',
      description: 'صناعة السيارات والطيران',
      icon: Factory
    }, {
      id: 'tourism',
      name: 'السياحة',
      description: 'السياحة والصناعة التقليدية',
      icon: PlaneTakeoff
    }, {
      id: 'agriculture',
      name: 'الزراعة',
      description: 'مخطط المغرب الأخضر',
      icon: Leaf
    }, {
      id: 'energy',
      name: 'الطاقة',
      description: 'الطاقة المتجددة والمستدامة',
      icon: Sun
    }, {
      id: 'technology',
      name: 'التكنولوجيا',
      description: 'التحول الرقمي والابتكار',
      icon: Laptop
    }, {
      id: 'education',
      name: 'التعليم',
      description: 'التعليم والبحث العلمي',
      icon: GraduationCap
    }, {
      id: 'culture',
      name: 'الثقافة',
      description: 'التراث المغربي والفنون',
      icon: Landmark
    }, {
      id: 'infrastructure',
      name: 'البنية التحتية',
      description: 'النقل والمواصلات',
      icon: Building2
    }]
  },
  موريتانيا: {
    name: 'موريتانيا',
    flag: '🇲🇷',
    description: 'آخر الأخبار والتطورات من الجمهورية الإسلامية الموريتانية',
    subCategories: [{
      id: 'mining',
      name: 'التعدين',
      description: 'التعدين والثروة المعدنية',
      icon: Factory
    }, {
      id: 'fishing',
      name: 'الصيد البحري',
      description: 'الثروة السمكية والصيد',
      icon: Ship
    }, {
      id: 'agriculture',
      name: 'الزراعة',
      description: 'التنمية الزراعية والرعي',
      icon: Leaf
    }, {
      id: 'energy',
      name: 'الطاقة',
      description: 'الطاقة المتجددة والنفط والغاز',
      icon: Sun
    }, {
      id: 'infrastructure',
      name: 'البنية التحتية',
      description: 'تطوير البنية التحتية',
      icon: Building2
    }, {
      id: 'education',
      name: 'التعليم',
      description: 'تطوير التعليم والتدريب',
      icon: GraduationCap
    }, {
      id: 'health',
      name: 'الصحة',
      description: 'الخدمات الصحية والطبية',
      icon: HeartPulse
    }, {
      id: 'development',
      name: 'التنمية',
      description: 'المشاريع التنموية والاستثمار',
      icon: DollarSign
    }]
  },
  اليمن: {
    name: 'اليمن',
    flag: '🇾🇪',
    description: 'آخر الأخبار والتطورات من الجمهورية اليمنية',
    subCategories: [{
      id: 'reconstruction',
      name: 'إعادة الإعمار',
      description: 'مشاريع إعادة الإعمار والتأهيل',
      icon: Building2
    }, {
      id: 'agriculture',
      name: 'الزراعة',
      description: 'الإنتاج الزراعي والبن اليمني',
      icon: Leaf
    }, {
      id: 'fishing',
      name: 'الصيد البحري',
      description: 'تطوير قطاع الصيد البحري',
      icon: Ship
    }, {
      id: 'health',
      name: 'الصحة',
      description: 'الخدمات الصحية والطبية',
      icon: HeartPulse
    }, {
      id: 'education',
      name: 'التعليم',
      description: 'تطوير التعليم والمدارس',
      icon: GraduationCap
    }, {
      id: 'heritage',
      name: 'التراث',
      description: 'المواقع التاريخية والأثرية',
      icon: Landmark
    }, {
      id: 'development',
      name: 'التنمية',
      description: 'المشاريع التنموية والإغاثة',
      icon: Users
    }, {
      id: 'infrastructure',
      name: 'البنية التحتية',
      description: 'إعادة تأهيل البنية التحتية',
      icon: Warehouse
    }]
  },
  السودان: {
    name: 'السودان',
    flag: '🇸🇩',
    description: 'آخر الأخبار والتطورات من جمهورية السودان',
    subCategories: [{
      id: 'agriculture',
      name: 'الزراعة',
      description: 'التنمية الزراعية والري',
      icon: Leaf
    }, {
      id: 'mining',
      name: 'التعدين',
      description: 'الثروات المعدنية والذهب',
      icon: Factory
    }, {
      id: 'infrastructure',
      name: 'البنية التحتية',
      description: 'مشاريع التطوير والإعمار',
      icon: Building2
    }, {
      id: 'education',
      name: 'التعليم',
      description: 'تطوير التعليم والجامعات',
      icon: GraduationCap
    }, {
      id: 'health',
      name: 'الصحة',
      description: 'الخدمات الصحية والطبية',
      icon: HeartPulse
    }, {
      id: 'culture',
      name: 'الثقافة',
      description: 'التراث السوداني والفنون',
      icon: Landmark
    }, {
      id: 'industry',
      name: 'الصناعة',
      description: 'التنمية الصناعية والإنتاج',
      icon: Warehouse
    }, {
      id: 'development',
      name: 'التنمية',
      description: 'المشاريع التنموية والاستثمار',
      icon: DollarSign
    }]
  }
};
interface CountryPageProps {
  countryId: string;
}
export const CountryPage: React.FC<CountryPageProps> = ({
  countryId
}) => {
  const data = countryData[countryId];
  if (!data) return null;
  return <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-4xl">{data.flag}</span>
          <h1 className="text-3xl font-bold text-[#EC4E20]">{data.name}</h1>
        </div>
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