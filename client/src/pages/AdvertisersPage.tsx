import { useState } from "react";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Badge } from "../components/ui/badge";
import { useToast } from "../hooks/use-toast";
import { Monitor, Layout, Image, FileText, Play, Mail, Phone, Building } from "lucide-react";

const adOptions = [
  {
    id: 'top',
    title: 'الإعلان العلوي',
    description: 'يظهر في أعلى الصفحة قبل المحتوى الرئيسي، مما يضمن أقصى قدر من الوضوح والانتباه',
    advantages: [
      'أعلى معدل مشاهدة وتفاعل',
      'يظهر فور تحميل الصفحة',
      'مناسب لجميع أنواع الحملات الإعلانية',
      'تأثير بصري قوي'
    ],
    formats: ['JPG', 'PNG', 'GIF', 'MP4', 'WEBM', 'MOV'],
    sizes: '728×90 بكسل (ديسكتوب) | 320×50 بكسل (موبايل)',
    maxSize: '5 ميجابايت',
    icon: Monitor,
    color: 'bg-blue-500',
    position: 'top'
  },
  {
    id: 'bottom',
    title: 'الإعلان السفلي',
    description: 'يظهر في أسفل الصفحة بعد قراءة المحتوى، مما يوفر فرصة ممتازة للتفاعل مع القراء المهتمين',
    advantages: [
      'يستهدف القراء المهتمين بالمحتوى',
      'معدل تحويل عالي',
      'لا يتداخل مع تجربة القراءة',
      'مناسب للحملات التفاعلية'
    ],
    formats: ['JPG', 'PNG', 'GIF', 'MP4', 'WEBM', 'MOV'],
    sizes: '728×90 بكسل (ديسكتوب) | 320×50 بكسل (موبايل)',
    maxSize: '5 ميجابايت',
    icon: Layout,
    color: 'bg-green-500',
    position: 'bottom'
  },
  {
    id: 'background',
    title: 'الإعلان الخلفي',
    description: 'إعلان خلفية كاملة للصفحة مع بطاقة راعي عائمة، يوفر تجربة بصرية غامرة ومميزة',
    advantages: [
      'تأثير بصري فريد وغامر',
      'برندينج قوي للعلامة التجارية',
      'مساحة إعلانية حصرية',
      'بطاقة راعي مخصصة مع الشعار'
    ],
    formats: ['JPG', 'PNG', 'GIF', 'MP4', 'WEBM', 'MOV'],
    sizes: '1920×1080 بكسل (الخلفية) + شعار 200×100 بكسل',
    maxSize: '10 ميجابايت',
    icon: Image,
    color: 'bg-purple-500',
    position: 'background'
  },
  {
    id: 'native',
    title: 'الإعلانات الأصلية',
    description: 'إعلانات تظهر بشكل طبيعي ضمن تدفق الأخبار، مما يوفر تجربة إعلانية غير تدخلية وفعالة',
    advantages: [
      'تندمج طبيعياً مع المحتوى',
      'معدل تفاعل مرتفع',
      'تجربة مستخدم أفضل',
      'مناسبة للمحتوى التحريري'
    ],
    formats: ['نصوص + روابط'],
    sizes: 'عنوان 500 حرف كحد أقصى',
    maxSize: 'غير محدود',
    icon: FileText,
    color: 'bg-orange-500',
    position: 'native'
  }
];

export default function AdvertisersPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    adType: '',
    message: '',
    budget: ''
  });
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Create comprehensive message for advertisers
      const advertisingMessage = `
طلب إعلان جديد:

الشركة: ${formData.company}
الهاتف: ${formData.phone}
نوع الإعلان: ${formData.adType}
الميزانية: ${formData.budget}

تفاصيل إضافية:
${formData.message}
      `.trim();

      const contactData = {
        name: formData.name,
        email: formData.email,
        subject: `طلب إعلان - ${formData.company || formData.name}`,
        message: advertisingMessage,
        category: 'إعلان'
      };

      const response = await fetch('/api/contact-messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contactData),
      });

      if (response.ok) {
        toast({
          title: "تم إرسال الطلب بنجاح",
          description: "سنتواصل معك خلال 24 ساعة لمناقشة احتياجاتك الإعلانية",
        });
        
        // Reset form
        setFormData({
          name: '',
          email: '',
          phone: '',
          company: '',
          adType: '',
          message: '',
          budget: ''
        });
      } else {
        const error = await response.json();
        toast({
          title: "خطأ في الإرسال",
          description: "حدث خطأ أثناء إرسال الطلب. يرجى المحاولة مرة أخرى.",
          variant: "destructive"
        });
        console.error('Error submitting advertising form:', error);
      }
    } catch (error) {
      toast({
        title: "خطأ في الاتصال",
        description: "حدث خطأ أثناء إرسال الطلب. يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.",
        variant: "destructive"
      });
      console.error('Error submitting advertising form:', error);
    }
  };

  const AdOptionCard = ({ option }: { option: typeof adOptions[0] }) => (
    <Card className="h-full hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-center gap-3 mb-4">
          <div className={`p-3 rounded-lg ${option.color} bg-opacity-10`}>
            <option.icon className={`h-6 w-6 ${option.color.replace('bg-', 'text-')}`} />
          </div>
          <CardTitle className="text-xl text-gray-900 dark:text-white">
            {option.title}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
          {option.description}
        </p>
        
        <div>
          <h4 className="font-semibold text-gray-900 dark:text-white mb-2">المزايا:</h4>
          <ul className="space-y-1">
            {option.advantages.map((advantage, index) => (
              <li key={index} className="text-sm text-gray-600 dark:text-gray-300 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-[#EC4E20] rounded-full"></div>
                {advantage}
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2">
          <div>
            <span className="font-semibold text-gray-900 dark:text-white">الصيغ المدعومة: </span>
            <div className="flex flex-wrap gap-1 mt-1">
              {option.formats.map((format, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {format}
                </Badge>
              ))}
            </div>
          </div>
          
          <div>
            <span className="font-semibold text-gray-900 dark:text-white">الأبعاد: </span>
            <span className="text-sm text-gray-600 dark:text-gray-300">{option.sizes}</span>
          </div>
          
          <div>
            <span className="font-semibold text-gray-900 dark:text-white">الحد الأقصى للحجم: </span>
            <span className="text-sm text-gray-600 dark:text-gray-300">{option.maxSize}</span>
          </div>
        </div>

        {/* Visual representation */}
        <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-2 text-center">
            موضع الإعلان
          </div>
          {option.position === 'top' && (
            <div className="space-y-1">
              <div className="h-8 bg-[#EC4E20] bg-opacity-20 rounded border-2 border-dashed border-[#EC4E20] flex items-center justify-center">
                <span className="text-xs text-[#EC4E20] font-semibold">الإعلان العلوي</span>
              </div>
              <div className="grid grid-cols-4 gap-1">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
                ))}
              </div>
            </div>
          )}
          {option.position === 'bottom' && (
            <div className="space-y-1">
              <div className="grid grid-cols-4 gap-1">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
                ))}
              </div>
              <div className="h-8 bg-[#EC4E20] bg-opacity-20 rounded border-2 border-dashed border-[#EC4E20] flex items-center justify-center">
                <span className="text-xs text-[#EC4E20] font-semibold">الإعلان السفلي</span>
              </div>
            </div>
          )}
          {option.position === 'background' && (
            <div className="relative">
              {/* Background pattern */}
              <div 
                className="h-24 rounded border-2 border-dashed border-[#EC4E20] flex items-center justify-center relative overflow-hidden"
                style={{
                  background: `
                    linear-gradient(45deg, rgba(236, 78, 32, 0.1) 25%, transparent 25%), 
                    linear-gradient(-45deg, rgba(236, 78, 32, 0.1) 25%, transparent 25%), 
                    linear-gradient(45deg, transparent 75%, rgba(236, 78, 32, 0.1) 75%), 
                    linear-gradient(-45deg, transparent 75%, rgba(236, 78, 32, 0.1) 75%)
                  `,
                  backgroundSize: '8px 8px',
                  backgroundPosition: '0 0, 0 4px, 4px -4px, -4px 0px'
                }}
              >

                
                {/* Floating subcategory cards on top */}
                <div className="absolute inset-0 grid grid-cols-4 gap-1 p-2">
                  {[...Array(8)].map((_, i) => (
                    <div 
                      key={i} 
                      className="bg-gray-200 dark:bg-gray-700 rounded opacity-90"
                      style={{ height: '38px' }}
                    >
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Floating sponsor card */}
              <div className="absolute bottom-2 left-2 bg-white dark:bg-gray-800 p-2 rounded shadow text-xs border z-10">
                <div className="flex items-center gap-1">
                  <div className="w-4 h-3 bg-gray-300 rounded"></div>
                  <span className="text-gray-600 dark:text-gray-300">الصفحة برعاية</span>
                </div>
              </div>
            </div>
          )}
          {option.position === 'native' && (
            <div className="grid grid-cols-4 gap-1">
              {[...Array(8)].map((_, i) => (
                <div key={i} className={`h-12 rounded ${i === 2 ? 'bg-[#EC4E20] bg-opacity-20 border-2 border-dashed border-[#EC4E20] flex items-center justify-center' : 'bg-gray-200 dark:bg-gray-700'}`}>
                  {i === 2 && <span className="text-xs text-[#EC4E20] font-semibold">إعلان</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen" dir="rtl">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            خيارات الإعلان على منصة عصفور
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            اكتشف الفرص الإعلانية المتنوعة على أكبر منصة إخبارية عربية، ووصل إلى ملايين القراء في جميع أنحاء العالم العربي
          </p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 text-center shadow-sm">
            <div className="text-3xl font-bold text-[#EC4E20] mb-2">2M+</div>
            <div className="text-gray-600 dark:text-gray-300">مشاهدة شهرية</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 text-center shadow-sm">
            <div className="text-3xl font-bold text-[#EC4E20] mb-2">22</div>
            <div className="text-gray-600 dark:text-gray-300">دولة عربية</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 text-center shadow-sm">
            <div className="text-3xl font-bold text-[#EC4E20] mb-2">10+</div>
            <div className="text-gray-600 dark:text-gray-300">تصنيف إخباري</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 text-center shadow-sm">
            <div className="text-3xl font-bold text-[#EC4E20] mb-2">500K+</div>
            <div className="text-gray-600 dark:text-gray-300">قارئ نشط</div>
          </div>
        </div>

        {/* Ad Options */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">
            خيارات الإعلان المتاحة
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {adOptions.map((option) => (
              <AdOptionCard key={option.id} option={option} />
            ))}
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-8 shadow-sm">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              طلب معلومات إضافية
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              املأ النموذج أدناه وسنتواصل معك خلال 24 ساعة لمناقشة احتياجاتك الإعلانية وتقديم عرض أسعار مخصص
            </p>
          </div>

          <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  الاسم الكامل *
                </label>
                <Input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full"
                  placeholder="أدخل اسمك الكامل"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  البريد الإلكتروني *
                </label>
                <Input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full"
                  placeholder="example@company.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  رقم الهاتف
                </label>
                <Input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full"
                  placeholder="+966 50 123 4567"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  اسم الشركة *
                </label>
                <Input
                  type="text"
                  required
                  value={formData.company}
                  onChange={(e) => setFormData({...formData, company: e.target.value})}
                  className="w-full"
                  placeholder="أدخل اسم شركتك"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  نوع الإعلان المطلوب
                </label>
                <Select value={formData.adType} onValueChange={(value) => setFormData({...formData, adType: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر نوع الإعلان" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="top">الإعلان العلوي</SelectItem>
                    <SelectItem value="bottom">الإعلان السفلي</SelectItem>
                    <SelectItem value="background">الإعلان الخلفي</SelectItem>
                    <SelectItem value="native">الإعلانات الأصلية</SelectItem>
                    <SelectItem value="multiple">عدة أنواع</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  الميزانية المتوقعة (دولار أمريكي)
                </label>
                <Select value={formData.budget} onValueChange={(value) => setFormData({...formData, budget: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر الميزانية" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1000-5000">$1,000 - $5,000</SelectItem>
                    <SelectItem value="5000-10000">$5,000 - $10,000</SelectItem>
                    <SelectItem value="10000-25000">$10,000 - $25,000</SelectItem>
                    <SelectItem value="25000-50000">$25,000 - $50,000</SelectItem>
                    <SelectItem value="50000+">$50,000+</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                تفاصيل إضافية
              </label>
              <Textarea
                value={formData.message}
                onChange={(e) => setFormData({...formData, message: e.target.value})}
                rows={4}
                className="w-full"
                placeholder="أخبرنا المزيد عن أهدافك الإعلانية، الجمهور المستهدف، أو أي متطلبات خاصة..."
              />
            </div>

            <div className="text-center">
              <Button type="submit" size="lg" className="bg-[#EC4E20] hover:bg-[#d63a16] text-white px-8">
                <Mail className="w-5 h-5 mr-2" />
                إرسال الطلب
              </Button>
            </div>
          </form>


        </div>
      </main>

      <Footer />
    </div>
  );
}