import { useState } from 'react';
import { Mail, Send, CheckCircle } from 'lucide-react';
import { Button } from './button';
import { Input } from './input';
import { useToast } from '../../hooks/use-toast';

interface EmailSubscriptionProps {
  source?: string;
  interests?: string[];
  className?: string;
}

export const EmailSubscription: React.FC<EmailSubscriptionProps> = ({ 
  source = 'blog', 
  interests = [],
  className = '' 
}) => {
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const { toast } = useToast();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim()) {
      toast({
        variant: "destructive",
        title: "خطأ",
        description: "يرجى إدخال عنوان البريد الإلكتروني"
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/kit/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          firstName: firstName.trim() || undefined,
          language: 'ar',
          source,
          interests
        }),
      });

      const result = await response.json();

      if (result.success) {
        setIsSubscribed(true);
        setEmail('');
        setFirstName('');
        toast({
          title: "تم الاشتراك بنجاح!",
          description: "شكراً لاشتراكك في نشرة عصفور الإخبارية",
        });
      } else {
        toast({
          variant: "destructive",
          title: "فشل في الاشتراك",
          description: result.message || "حدث خطأ أثناء الاشتراك، يرجى المحاولة مرة أخرى"
        });
      }
    } catch (error) {
      console.error('Subscription error:', error);
      toast({
        variant: "destructive",
        title: "خطأ في الشبكة",
        description: "تعذر الاتصال بالخادم، يرجى المحاولة لاحقاً"
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubscribed) {
    return (
      <div className={`bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-6 text-center ${className}`}>
        <CheckCircle className="w-12 h-12 text-green-600 dark:text-green-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-green-800 dark:text-green-200 mb-2">
          تم الاشتراك بنجاح!
        </h3>
        <p className="text-green-700 dark:text-green-300">
          ستصلك أحدث المقالات والتحديثات على بريدك الإلكتروني
        </p>
      </div>
    );
  }

  return (
    <div className={`bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border border-orange-200 dark:border-orange-800 rounded-lg p-6 ${className}`}>
      <div className="flex items-center gap-3 mb-4">
        <Mail className="w-6 h-6 text-[#EC4E20]" />
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          اشترك في النشرة الإخبارية
        </h3>
      </div>
      
      <p className="text-gray-700 dark:text-gray-300 mb-6">
        احصل على أحدث المقالات والتحديثات من مدونة عصفور مباشرة في بريدك الإلكتروني
      </p>

      <form onSubmit={handleSubscribe} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Input
              type="text"
              placeholder="الاسم الأول (اختياري)"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="bg-white dark:bg-gray-800 border-orange-200 dark:border-orange-700 focus:border-[#EC4E20] focus:ring-[#EC4E20]"
              dir="rtl"
            />
          </div>
          <div>
            <Input
              type="email"
              placeholder="عنوان البريد الإلكتروني *"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-white dark:bg-gray-800 border-orange-200 dark:border-orange-700 focus:border-[#EC4E20] focus:ring-[#EC4E20]"
              required
              dir="rtl"
            />
          </div>
        </div>

        <Button 
          type="submit" 
          disabled={isLoading}
          className="w-full bg-[#EC4E20] hover:bg-[#D63D1A] text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              جاري الاشتراك...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              اشترك الآن
            </>
          )}
        </Button>
      </form>

      <p className="text-xs text-gray-600 dark:text-gray-400 mt-4 text-center">
        بالاشتراك، أنت توافق على تلقي رسائل بريد إلكتروني من عصفور. يمكنك إلغاء الاشتراك في أي وقت.
      </p>
    </div>
  );
};