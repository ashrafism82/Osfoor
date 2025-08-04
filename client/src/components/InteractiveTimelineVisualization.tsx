import React, { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calendar, Clock, Globe, TrendingUp, Filter, Eye, Languages } from 'lucide-react';
import { format, parseISO, subDays, startOfDay, endOfDay } from 'date-fns';
import { ar } from 'date-fns/locale';

interface TimelineArticle {
  id: number;
  title: string;
  publishedAt: string;
  source: string;
  category: string;
  language: 'ar' | 'en';
  isTranslated: boolean;
  originalLanguage?: string;
  viewCount?: number;
  engagementScore?: number;
}

interface TimelineData {
  date: string;
  articles: TimelineArticle[];
  arabicCount: number;
  englishCount: number;
  translatedCount: number;
  totalViews: number;
}

const InteractiveTimelineVisualization: React.FC = () => {
  const [selectedLanguage, setSelectedLanguage] = useState<'all' | 'ar' | 'en'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [timeRange, setTimeRange] = useState<number>(7); // Days
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Fetch timeline data
  const { data: timelineData, isLoading } = useQuery({
    queryKey: ['/api/analytics/timeline', timeRange, selectedLanguage, selectedCategory],
    queryFn: async () => {
      const params = new URLSearchParams({
        days: timeRange.toString(),
        ...(selectedLanguage !== 'all' && { language: selectedLanguage }),
        ...(selectedCategory !== 'all' && { category: selectedCategory })
      });
      
      const response = await fetch(`/api/analytics/timeline?${params}`);
      if (!response.ok) throw new Error('Failed to fetch timeline data');
      return response.json() as TimelineData[];
    }
  });

  // Fetch categories for filter
  const { data: categories } = useQuery({
    queryKey: ['/api/categories'],
    queryFn: async () => {
      const response = await fetch('/api/categories');
      if (!response.ok) throw new Error('Failed to fetch categories');
      return response.json();
    }
  });

  const maxArticles = useMemo(() => {
    if (!timelineData) return 0;
    return Math.max(...timelineData.map(d => d.articles.length));
  }, [timelineData]);

  const selectedDateData = useMemo(() => {
    if (!selectedDate || !timelineData) return null;
    return timelineData.find(d => d.date === selectedDate);
  }, [selectedDate, timelineData]);

  const getBarHeight = (count: number) => {
    if (maxArticles === 0) return 0;
    return Math.max((count / maxArticles) * 200, 4); // Min height of 4px
  };

  const getLanguageColor = (article: TimelineArticle) => {
    if (article.isTranslated) return 'bg-purple-500';
    return article.language === 'ar' ? 'bg-green-500' : 'bg-blue-500';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-6" dir="rtl">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
        <div className="mb-4 lg:mb-0">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            الجدول الزمني التفاعلي متعدد اللغات
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            استكشف المحتوى عبر الزمن واللغات المختلفة
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap gap-4">
          {/* Time Range */}
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(Number(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value={7}>آخر 7 أيام</option>
            <option value={14}>آخر 14 يوم</option>
            <option value={30}>آخر 30 يوم</option>
            <option value={90}>آخر 90 يوم</option>
          </select>

          {/* Language Filter */}
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="all">جميع اللغات</option>
            <option value="ar">العربية</option>
            <option value="en">الإنجليزية</option>
          </select>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="all">جميع الفئات</option>
            {categories?.map((cat: any) => (
              <option key={cat.id} value={cat.id}>
                {cat.nameAr || cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-6 mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-500 rounded"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">محتوى عربي أصلي</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-500 rounded"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">محتوى إنجليزي أصلي</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-purple-500 rounded"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">محتوى مترجم</span>
        </div>
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-orange-500" />
          <span className="text-sm text-gray-700 dark:text-gray-300">معدل المشاركة</span>
        </div>
      </div>

      {/* Timeline Chart */}
      <div className="mb-6">
        <div className="flex items-end justify-center gap-2 h-64 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg overflow-x-auto">
          {timelineData?.map((dayData, index) => (
            <div
              key={dayData.date}
              className="flex flex-col items-center cursor-pointer group min-w-[60px]"
              onClick={() => setSelectedDate(selectedDate === dayData.date ? null : dayData.date)}
            >
              {/* Bar */}
              <div className="relative flex flex-col-reverse items-center">
                {/* Arabic content */}
                <div
                  className={`w-8 bg-green-500 hover:bg-green-600 transition-all duration-200 ${
                    selectedDate === dayData.date ? 'ring-2 ring-orange-500' : ''
                  }`}
                  style={{ height: `${getBarHeight(dayData.arabicCount)}px` }}
                  title={`محتوى عربي: ${dayData.arabicCount}`}
                />
                
                {/* English content */}
                <div
                  className={`w-8 bg-blue-500 hover:bg-blue-600 transition-all duration-200 ${
                    selectedDate === dayData.date ? 'ring-2 ring-orange-500' : ''
                  }`}
                  style={{ height: `${getBarHeight(dayData.englishCount)}px` }}
                  title={`محتوى إنجليزي: ${dayData.englishCount}`}
                />
                
                {/* Translated content */}
                <div
                  className={`w-8 bg-purple-500 hover:bg-purple-600 transition-all duration-200 ${
                    selectedDate === dayData.date ? 'ring-2 ring-orange-500' : ''
                  }`}
                  style={{ height: `${getBarHeight(dayData.translatedCount)}px` }}
                  title={`محتوى مترجم: ${dayData.translatedCount}`}
                />
              </div>

              {/* Date Label */}
              <div className="mt-2 text-xs text-gray-600 dark:text-gray-400 text-center">
                {format(parseISO(dayData.date), 'dd/MM', { locale: ar })}
              </div>

              {/* Tooltip on hover */}
              <div className="opacity-0 group-hover:opacity-100 absolute bottom-full mb-2 p-2 bg-gray-900 text-white text-xs rounded shadow-lg transition-opacity z-10">
                <div>التاريخ: {format(parseISO(dayData.date), 'dd MMMM yyyy', { locale: ar })}</div>
                <div>إجمالي المقالات: {dayData.articles.length}</div>
                <div>المشاهدات: {dayData.totalViews.toLocaleString('ar')}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Selected Date Details */}
      {selectedDateData && (
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-orange-500" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              تفاصيل {format(parseISO(selectedDateData.date), 'dd MMMM yyyy', { locale: ar })}
            </h3>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">عربي أصلي</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {selectedDateData.arabicCount}
              </div>
            </div>

            <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-blue-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">إنجليزي أصلي</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {selectedDateData.englishCount}
              </div>
            </div>

            <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
              <div className="flex items-center gap-2">
                <Languages className="w-4 h-4 text-purple-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">مترجم</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {selectedDateData.translatedCount}
              </div>
            </div>

            <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-orange-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">المشاهدات</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {selectedDateData.totalViews.toLocaleString('ar')}
              </div>
            </div>
          </div>

          {/* Articles List */}
          <div className="space-y-3">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
              المقالات ({selectedDateData.articles.length})
            </h4>
            <div className="max-h-96 overflow-y-auto space-y-2">
              {selectedDateData.articles.map((article) => (
                <div
                  key={article.id}
                  className="flex items-start gap-3 p-3 bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600"
                >
                  <div className={`w-3 h-3 rounded-full mt-1 ${getLanguageColor(article)}`} />
                  <div className="flex-1 min-w-0">
                    <h5 className="font-medium text-gray-900 dark:text-white text-sm line-clamp-2">
                      {article.title}
                    </h5>
                    <div className="flex items-center gap-4 mt-1 text-xs text-gray-500 dark:text-gray-400">
                      <span>{article.source}</span>
                      <span>{article.category}</span>
                      <span>{format(parseISO(article.publishedAt), 'HH:mm')}</span>
                      {article.viewCount && (
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {article.viewCount.toLocaleString('ar')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InteractiveTimelineVisualization;