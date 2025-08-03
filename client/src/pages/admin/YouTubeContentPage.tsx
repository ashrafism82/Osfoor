import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { 
  Play, 
  RefreshCw, 
  Globe, 
  Clock, 
  Eye, 
  ThumbsUp, 
  ExternalLink,
  Download,
  Settings,
  Info
} from 'lucide-react';

interface TrendingVideo {
  videoId: string;
  title: string;
  author: string;
  viewCount: number;
  likeCount: number;
  lengthSeconds: number;
  publishedText: string;
  description: string;
  videoThumbnails: Array<{
    url: string;
    width: number;
    height: number;
  }>;
}

interface RegionInfo {
  name: string;
  name_ar: string;
}

// Arabic regions data
const ARABIC_REGIONS: Record<string, RegionInfo> = {
  'SA': { name: 'Saudi Arabia', name_ar: 'المملكة العربية السعودية' },
  'EG': { name: 'Egypt', name_ar: 'مصر' },
  'AE': { name: 'United Arab Emirates', name_ar: 'الإمارات العربية المتحدة' },
  'JO': { name: 'Jordan', name_ar: 'الأردن' },
  'LB': { name: 'Lebanon', name_ar: 'لبنان' },
  'KW': { name: 'Kuwait', name_ar: 'الكويت' },
  'QA': { name: 'Qatar', name_ar: 'قطر' },
  'BH': { name: 'Bahrain', name_ar: 'البحرين' },
  'OM': { name: 'Oman', name_ar: 'عمان' },
  'IQ': { name: 'Iraq', name_ar: 'العراق' },
  'YE': { name: 'Yemen', name_ar: 'اليمن' },
  'SY': { name: 'Syria', name_ar: 'سوريا' },
  'MA': { name: 'Morocco', name_ar: 'المغرب' },
  'DZ': { name: 'Algeria', name_ar: 'الجزائر' },
  'TN': { name: 'Tunisia', name_ar: 'تونس' },
  'SD': { name: 'Sudan', name_ar: 'السودان' },
  'SO': { name: 'Somalia', name_ar: 'الصومال' },
  'LY': { name: 'Libya', name_ar: 'ليبيا' },
  'DJ': { name: 'Djibouti', name_ar: 'جيبوتي' },
  'MR': { name: 'Mauritania', name_ar: 'موريتانيا' },
  'KM': { name: 'Comoros', name_ar: 'جزر القمر' },
  'PS': { name: 'Palestine', name_ar: 'فلسطين' }
};

export function YouTubeContentPage() {
  return (
    <AdminDashboard>
      <YouTubeContentPageContent />
    </AdminDashboard>
  );
}

function YouTubeContentPageContent() {
  const [selectedRegion, setSelectedRegion] = useState<string>('SA');
  const [minDuration, setMinDuration] = useState<number>(180);
  const [maxItems, setMaxItems] = useState<number>(50);
  const [videos, setVideos] = useState<TrendingVideo[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isGeneratingRSS, setIsGeneratingRSS] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const { toast } = useToast();

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    } else {
      return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  const fetchTrendingVideos = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/youtube/trending-content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          region: selectedRegion,
          minDuration,
          maxItems,
          filterArabic: true
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch trending videos');
      }

      const data = await response.json();
      setVideos(data.videos || []);
      setLastUpdated(new Date());
      
      // Show appropriate message based on data source
      if (data.usingDemoData) {
        toast({
          title: 'تم عرض محتوى تجريبي',
          description: `${data.message} - تم عرض ${data.videos?.length || 0} فيديو تجريبي`,
          variant: 'default',
        });
      } else {
        toast({
          title: 'تم جلب الفيديوهات بنجاح',
          description: `تم العثور على ${data.videos?.length || 0} فيديو من ${ARABIC_REGIONS[selectedRegion]?.name_ar}`,
        });
      }
    } catch (error) {
      console.error('Error fetching trending videos:', error);
      toast({
        title: 'خطأ في جلب الفيديوهات',
        description: 'حدث خطأ أثناء جلب الفيديوهات الشائعة',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const generateRSSFeed = async () => {
    setIsGeneratingRSS(true);
    try {
      const response = await fetch('/api/youtube/generate-rss', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          region: selectedRegion,
          minDuration,
          maxItems,
          filterArabic: true
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate RSS feed');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `youtube_trending_${selectedRegion}_${Date.now()}.xml`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);

      toast({
        title: 'تم إنشاء RSS بنجاح',
        description: 'تم تحميل ملف RSS للفيديوهات الشائعة',
      });
    } catch (error) {
      console.error('Error generating RSS feed:', error);
      toast({
        title: 'خطأ في إنشاء RSS',
        description: 'حدث خطأ أثناء إنشاء ملف RSS',
        variant: 'destructive',
      });
    } finally {
      setIsGeneratingRSS(false);
    }
  };

  const generateMultiRegionRSS = async () => {
    setIsGeneratingRSS(true);
    try {
      const response = await fetch('/api/youtube/generate-multi-rss', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          regions: ['SA', 'EG', 'AE', 'JO', 'LB', 'KW'],
          minDuration,
          maxItems: 25,
          filterArabic: true
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate multi-region RSS feeds');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `youtube_trending_multi_region_${Date.now()}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);

      toast({
        title: 'تم إنشاء RSS متعدد المناطق',
        description: 'تم تحميل ملفات RSS لعدة مناطق عربية',
      });
    } catch (error) {
      console.error('Error generating multi-region RSS:', error);
      toast({
        title: 'خطأ في إنشاء RSS متعدد المناطق',
        description: 'حدث خطأ أثناء إنشاء ملفات RSS',
        variant: 'destructive',
      });
    } finally {
      setIsGeneratingRSS(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">محتوى يوتيوب الشائع</h1>
        <p className="text-gray-600">إنشاء وإدارة خلاصات RSS للفيديوهات الشائعة في المناطق العربية</p>
      </div>

      {/* Configuration Panel */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            إعدادات الجلب
          </CardTitle>
          <CardDescription>
            تكوين معايير جلب الفيديوهات الشائعة من يوتيوب باستخدام Invidious API
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <Label htmlFor="region">المنطقة</Label>
              <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر المنطقة" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(ARABIC_REGIONS).map(([code, info]) => (
                    <SelectItem key={code} value={code}>
                      <span className="flex items-center gap-2">
                        <Globe className="h-4 w-4" />
                        {info.name_ar} ({code})
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="duration">الحد الأدنى للمدة (ثانية)</Label>
              <Input
                id="duration"
                type="number"
                value={minDuration}
                onChange={(e) => setMinDuration(parseInt(e.target.value) || 180)}
                min="60"
                max="3600"
              />
            </div>

            <div>
              <Label htmlFor="maxItems">عدد الفيديوهات</Label>
              <Input
                id="maxItems"
                type="number"
                value={maxItems}
                onChange={(e) => setMaxItems(parseInt(e.target.value) || 50)}
                min="10"
                max="100"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button onClick={fetchTrendingVideos} disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4 mr-2" />
              )}
              جلب الفيديوهات
            </Button>

            <Button 
              onClick={generateRSSFeed} 
              disabled={isGeneratingRSS || videos.length === 0}
              variant="outline"
            >
              {isGeneratingRSS ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Download className="w-4 h-4 mr-2" />
              )}
              إنشاء RSS
            </Button>

            <Button 
              onClick={generateMultiRegionRSS} 
              disabled={isGeneratingRSS}
              variant="outline"
            >
              {isGeneratingRSS ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Globe className="w-4 h-4 mr-2" />
              )}
              RSS متعدد المناطق
            </Button>
          </div>

          {lastUpdated && (
            <div className="mt-4 text-sm text-gray-500">
              آخر تحديث: {lastUpdated.toLocaleString('ar-SA')}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Videos Display */}
      {videos.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Play className="h-5 w-5" />
              الفيديوهات الشائعة ({videos.length})
            </CardTitle>
            <CardDescription>
              فيديوهات شائعة من {ARABIC_REGIONS[selectedRegion]?.name_ar} بحد أدنى {formatDuration(minDuration)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {videos.map((video) => (
                <div key={video.videoId} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex gap-4">
                    {/* Thumbnail */}
                    <div className="flex-shrink-0">
                      <img 
                        src={video.videoThumbnails?.[0]?.url || `https://img.youtube.com/vi/${video.videoId}/mqdefault.jpg`}
                        alt={video.title}
                        className="w-32 h-20 object-cover rounded"
                      />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 line-clamp-2 mb-2">
                        {video.title}
                      </h3>
                      
                      <div className="flex items-center gap-4 text-sm text-gray-500 mb-2">
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {formatDuration(video.lengthSeconds)}
                        </span>
                        
                        {video.viewCount && (
                          <span className="flex items-center gap-1">
                            <Eye className="h-4 w-4" />
                            {formatNumber(video.viewCount)} مشاهدة
                          </span>
                        )}
                        
                        {video.likeCount && (
                          <span className="flex items-center gap-1">
                            <ThumbsUp className="h-4 w-4" />
                            {formatNumber(video.likeCount)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary">{video.author}</Badge>
                          <span className="text-sm text-gray-500">{video.publishedText}</span>
                        </div>
                        
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => window.open(`https://youtube.com/watch?v=${video.videoId}`, '_blank')}
                        >
                          <ExternalLink className="h-4 w-4 mr-1" />
                          فتح
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Info Panel */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            معلومات النظام
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-gray-600 space-y-2">
            <p>• يستخدم النظام Invidious API للحصول على الفيديوهات الشائعة من يوتيوب</p>
            <p>• يتم تصفية الفيديوهات للمحتوى العربي بناءً على العنوان والوصف واسم القناة</p>
            <p>• الحد الأدنى للمدة يساعد في تصفية الفيديوهات القصيرة</p>
            <p>• يمكن إنشاء خلاصات RSS فردية أو متعددة المناطق</p>
            <p>• جميع خلاصات RSS تدعم الترميز UTF-8 والنصوص العربية</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}