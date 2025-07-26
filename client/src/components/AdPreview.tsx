import { Badge } from "@/components/ui/badge";

interface AdPreviewProps {
  ad: {
    id: number;
    adType: string;
    imageUrl?: string;
    linkUrl?: string;
    googleAdsense?: boolean;
    adsenseCode?: string;
    backgroundColor?: string;
    textColor?: string;
    gradientStart?: string;
    gradientEnd?: string;
    isActive: boolean;
    sponsorLogo?: string;
    adminNotes?: string;
    impressions: number;
    clicks: number;
    categoryId?: number;
    countryId?: number;
    startDate?: string;
    endDate?: string;
  };
  categories?: any[];
  countries?: any[];
}

export function AdPreview({ ad, categories = [], countries = [] }: AdPreviewProps) {
  const getAdTypeLabel = (type: string) => {
    const labels = {
      'top': 'إعلان علوي',
      'bottom': 'إعلان سفلي', 
      'card': 'بطاقة إعلانية',
      'background': 'إعلان خلفية'
    };
    return labels[type as keyof typeof labels] || type;
  };

  const getStatusBadge = () => {
    if (!ad.isActive) return <Badge variant="secondary">غير نشط</Badge>;
    
    const now = new Date();
    const startDate = ad.startDate ? new Date(ad.startDate) : null;
    const endDate = ad.endDate ? new Date(ad.endDate) : null;
    
    if (startDate && now < startDate) return <Badge variant="outline">مجدول</Badge>;
    if (endDate && now > endDate) return <Badge variant="destructive">منتهي</Badge>;
    
    return <Badge variant="default" className="bg-green-500">نشط</Badge>;
  };

  const getCategoryName = () => {
    if (!ad.categoryId) return 'جميع الفئات';
    const category = categories.find(c => c.id === ad.categoryId);
    return category?.nameAr || 'فئة غير محددة';
  };

  const getCountryName = () => {
    if (!ad.countryId) return 'جميع الدول';
    const country = countries.find(c => c.id === ad.countryId);
    return country?.nameAr || 'دولة غير محددة';
  };

  const renderAdContent = () => {
    if (ad.googleAdsense && ad.adsenseCode) {
      return (
        <div className="bg-gray-100 dark:bg-gray-800 rounded p-4 border-2 border-dashed border-gray-300">
          <div className="text-center text-gray-600 dark:text-gray-400">
            <div className="text-lg font-bold mb-2">Google AdSense</div>
            <div className="text-sm">كود الإعلان سيظهر هنا</div>
          </div>
        </div>
      );
    }

    if (ad.imageUrl) {
      return (
        <div className="relative">
          <img 
            src={ad.imageUrl} 
            alt="Ad Preview"
            className="w-full h-32 object-cover rounded"
            onError={(e) => {
              e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xNTAgMTAwTDEyNSA3NUwxNzUgNzVMMTUwIDEwMFoiIGZpbGw9IiM5Q0E0QUYiLz4KPC9zdmc+';
            }}
          />
          {ad.linkUrl && (
            <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
              <span className="text-white text-sm bg-black bg-opacity-50 px-2 py-1 rounded">
                انقر للزيارة
              </span>
            </div>
          )}
        </div>
      );
    }

    // Fallback for ads without image
    return (
      <div 
        className="h-32 rounded flex items-center justify-center text-white text-center"
        style={{
          background: ad.gradientStart && ad.gradientEnd 
            ? `linear-gradient(135deg, ${ad.gradientStart}, ${ad.gradientEnd})`
            : ad.backgroundColor || '#EC4E20'
        }}
      >
        <div>
          <div className="text-lg font-bold mb-1">إعلان مميز</div>
          <div className="text-sm opacity-90">
            {getAdTypeLabel(ad.adType)}
          </div>
        </div>
      </div>
    );
  };

  const renderByType = () => {
    switch (ad.adType) {
      case 'top':
        return (
          <div className="border-2 border-orange-200 rounded-lg overflow-hidden">
            <div className="bg-orange-50 px-3 py-1 text-xs text-orange-700 font-medium">
              إعلان علوي - يظهر أعلى الصفحة
            </div>
            <div className="p-3">
              <div className="h-20 w-full">
                {renderAdContent()}
              </div>
            </div>
          </div>
        );

      case 'bottom':
        return (
          <div className="border-2 border-blue-200 rounded-lg overflow-hidden">
            <div className="bg-blue-50 px-3 py-1 text-xs text-blue-700 font-medium">
              إعلان سفلي - يظهر أسفل الصفحة
            </div>
            <div className="p-3">
              <div className="h-20 w-full">
                {renderAdContent()}
              </div>
            </div>
          </div>
        );

      case 'card':
        return (
          <div className="border-2 border-green-200 rounded-lg overflow-hidden">
            <div className="bg-green-50 px-3 py-1 text-xs text-green-700 font-medium">
              بطاقة إعلانية - مدمجة مع المحتوى
            </div>
            <div className="p-3">
              {renderAdContent()}
            </div>
          </div>
        );

      case 'background':
        return (
          <div className="border-2 border-purple-200 rounded-lg overflow-hidden">
            <div className="bg-purple-50 px-3 py-1 text-xs text-purple-700 font-medium">
              إعلان خلفية - يظهر في خلفية الصفحة
            </div>
            <div className="p-3">
              <div className="h-24 w-full relative">
                {renderAdContent()}
                <div className="absolute inset-0 bg-white bg-opacity-30 flex items-center justify-center">
                  <span className="text-xs text-gray-600 bg-white px-2 py-1 rounded shadow">
                    محتوى الصفحة يظهر فوق الخلفية
                  </span>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return renderAdContent();
    }
  };

  return (
    <div className="space-y-3">
      {/* Ad Preview */}
      {renderByType()}
      
      {/* Ad Details */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">الحالة:</span>
          {getStatusBadge()}
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">الأولوية:</span>
          <span className="text-sm">{ad.priority}</span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">الاستهداف:</span>
          <div className="text-sm text-right">
            <div>{getCategoryName()}</div>
            <div className="text-gray-500">{getCountryName()}</div>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">الإحصائيات:</span>
          <div className="text-sm text-right">
            <div>{ad.impressions.toLocaleString()} مشاهدة</div>
            <div className="text-gray-500">{ad.clicks.toLocaleString()} نقرة</div>
          </div>
        </div>
      </div>
    </div>
  );
}