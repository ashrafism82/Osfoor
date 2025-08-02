import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Home } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900" dir="rtl">
      <Header />
      
      <main className="flex items-center justify-center min-h-[calc(100vh-200px)] px-4">
        <div className="text-center max-w-lg">
          {/* Osfoor Logo with silly face */}
          <div className="mb-8 flex justify-center">
            <div className="relative">
              {/* Osfoor logo placeholder - you can replace with actual logo */}
              <div className="w-32 h-32 bg-[#EC4E20] rounded-full flex items-center justify-center text-white text-4xl font-bold shadow-lg">
                عصفور
              </div>
              {/* Silly face overlay */}
              <div className="absolute -bottom-2 -right-2 bg-white rounded-full w-12 h-12 flex items-center justify-center shadow-md">
                <span className="text-2xl">☹️</span>
              </div>
            </div>
          </div>

          {/* Error message */}
          <h1 className="text-6xl font-bold text-[#EC4E20] mb-4">404</h1>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            أوبس! تهنا في الطريق
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
            يبدو أن الصفحة التي تبحث عنها قد طارت بعيداً مثل عصفور! 🐦<br />
            لا تقلق، سنعيدك إلى البيت بأمان.
          </p>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 bg-[#EC4E20] text-white rounded-lg hover:bg-[#FF9505] transition-colors text-lg font-medium shadow-lg">
              <Home className="w-5 h-5" />
              العودة للصفحة الرئيسية
            </Link>
            
            <button 
              onClick={() => window.history.back()}
              className="inline-flex items-center gap-2 px-6 py-3 border-2 border-[#EC4E20] text-[#EC4E20] rounded-lg hover:bg-[#EC4E20] hover:text-white transition-colors text-lg font-medium"
            >
              العودة للخلف
            </button>
          </div>

          {/* Fun fact */}
          <div className="mt-12 p-4 bg-orange-50 dark:bg-gray-800 rounded-lg border border-orange-200 dark:border-gray-700">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              💡 <strong>معلومة طريفة:</strong> كلمة "عصفور" تعني الطائر الصغير، 
              وموقعنا يطير بك عبر أحدث الأخبار من كل مكان!
            </p>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
