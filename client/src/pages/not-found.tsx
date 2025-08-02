import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50" dir="rtl">
      <Card className="w-full max-w-md mx-4">
        <CardContent className="pt-6">
          <div className="flex mb-4 gap-2 items-center">
            <AlertCircle className="h-8 w-8 text-red-500" />
            <h1 className="text-2xl font-bold text-gray-900">404 - الصفحة غير موجودة</h1>
          </div>

          <p className="mt-4 text-sm text-gray-600">
            عذراً، الصفحة التي تبحث عنها غير موجودة أو تم حذفها.
          </p>
          
          <button 
            onClick={() => window.history.back()}
            className="mt-4 px-4 py-2 bg-[#EC4E20] text-white rounded-lg hover:bg-[#FF9505] transition-colors"
          >
            العودة للخلف
          </button>
        </CardContent>
      </Card>
    </div>
  );
}
